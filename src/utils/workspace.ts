/**
 * Google Workspace REST API Integration Client
 * All calls use standard Google REST APIs with the user's OAuth access token.
 */

// 1. GMAIL: Send real email using Gmail REST API
export async function sendGmail(
  accessToken: string,
  to: string,
  subject: string,
  bodyHtml: string
) {
  const emailLines = [
    `To: ${to}`,
    'Content-Type: text/html; charset=utf-8',
    'MIME-Version: 1.0',
    `Subject: ${subject}`,
    '',
    bodyHtml
  ];
  
  const emailContent = emailLines.join('\n');
  const encodedEmail = btoa(unescape(encodeURIComponent(emailContent)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');

  const response = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ raw: encodedEmail })
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error?.message || 'Failed to send email via Gmail API');
  }

  return response.json();
}

// 2. GOOGLE DRIVE: List architectural files in Drive
export async function listDriveFiles(accessToken: string) {
  const response = await fetch(
    'https://www.googleapis.com/drive/v3/files?pageSize=10&fields=files(id,name,mimeType,webViewLink,thumbnailLink)',
    {
      method: 'GET',
      headers: { Authorization: `Bearer ${accessToken}` }
    }
  );

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error?.message || 'Failed to list Google Drive files');
  }

  return response.json();
}

// 2b. GOOGLE DRIVE: Create/upload a notes file to Google Drive
export async function createDriveFile(accessToken: string, name: string, content: string, mimeType = 'text/markdown') {
  const metadata = { name, mimeType };
  
  const form = new FormData();
  form.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
  form.append('file', new Blob([content], { type: mimeType }));

  const response = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart', {
    method: 'POST',
    headers: { Authorization: `Bearer ${accessToken}` },
    body: form
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error?.message || 'Failed to upload file to Google Drive');
  }

  return response.json();
}

// 3. GOOGLE SHEETS: Export habit logs to a new Google Sheet
export async function exportToGoogleSheets(accessToken: string, title: string, headers: string[], rows: any[][]) {
  // Create spreadsheet
  const createResponse = await fetch('https://sheets.googleapis.com/v4/spreadsheets', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      properties: { title }
    })
  });

  if (!createResponse.ok) {
    const err = await createResponse.json().catch(() => ({}));
    throw new Error(err.error?.message || 'Failed to create Google Sheet');
  }

  const sheetData = await createResponse.json();
  const spreadsheetId = sheetData.spreadsheetId;
  const webUrl = sheetData.spreadsheetUrl;

  // Append data (headers + rows)
  const values = [headers, ...rows];
  const appendResponse = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/Sheet1!A1:append?valueInputOption=RAW`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        values
      })
    }
  );

  if (!appendResponse.ok) {
    const err = await appendResponse.json().catch(() => ({}));
    throw new Error(err.error?.message || 'Failed to append logs to Google Sheet');
  }

  return { spreadsheetId, webUrl };
}

// 4. GOOGLE CALENDAR & GOOGLE MEET: Schedule Morning Block with real Google Meet link
export async function createCalendarEventWithMeet(
  accessToken: string,
  summary: string,
  description: string,
  startTime: string, // ISO format
  endTime: string, // ISO format
  includeMeet = true
) {
  const event: any = {
    summary,
    description,
    start: { dateTime: startTime, timeZone: 'UTC' },
    end: { dateTime: endTime, timeZone: 'UTC' }
  };

  if (includeMeet) {
    event.conferenceData = {
      createRequest: {
        requestId: `meet_${Date.now()}`,
        conferenceSolutionKey: { type: 'hangoutsMeet' }
      }
    };
  }

  const url = 'https://www.googleapis.com/calendar/v3/calendars/primary/events?conferenceDataVersion=1';
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(event)
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error?.message || 'Failed to create Google Calendar event');
  }

  const eventData = await response.json();
  const meetLink = eventData.hangoutLink || eventData.conferenceData?.entryPoints?.[0]?.uri || '';
  
  return {
    eventId: eventData.id,
    calendarUrl: eventData.htmlLink,
    meetLink
  };
}

// 5. GOOGLE DOCS: Export reflection logs into a structured Google Doc
export async function createGoogleDoc(accessToken: string, title: string, markdownContent: string) {
  // First, create a blank Google Doc
  const response = await fetch('https://docs.googleapis.com/v1/documents', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ title })
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error?.message || 'Failed to create Google Doc');
  }

  const docData = await response.json();
  const documentId = docData.documentId;

  // Insert the content into the doc
  const requests = [
    {
      insertText: {
        text: markdownContent,
        location: { index: 1 }
      }
    }
  ];

  const updateResponse = await fetch(`https://docs.googleapis.com/v1/documents/${documentId}:batchUpdate`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ requests })
  });

  if (!updateResponse.ok) {
    const err = await updateResponse.json().catch(() => ({}));
    throw new Error(err.error?.message || 'Failed to populate Google Doc content');
  }

  return {
    documentId,
    webUrl: `https://docs.google.com/document/d/${documentId}/edit`
  };
}

// 6. GOOGLE TASKS: Sync daily architecture checklists to Google Tasks
export async function createGoogleTask(accessToken: string, title: string, notes: string, dueDateStr?: string) {
  const task: any = { title, notes };
  if (dueDateStr) {
    task.due = `${dueDateStr}T00:00:00.000Z`;
  }

  const response = await fetch('https://tasks.googleapis.com/v1/lists/@default/tasks', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(task)
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error?.message || 'Failed to sync to Google Tasks');
  }

  return response.json();
}

// 7. GOOGLE FORMS: Create feedback form for architectural studies
export async function createGoogleForm(accessToken: string, title: string) {
  const response = await fetch('https://forms.googleapis.com/v1/forms', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      info: { title, documentTitle: title }
    })
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error?.message || 'Failed to create Google Form');
  }

  const formData = await response.json();
  return {
    formId: formData.formId,
    responderUri: formData.responderUri,
    editUri: `https://docs.google.com/forms/d/${formData.formId}/edit`
  };
}

// 8. GOOGLE CHAT: Send progress report card to a Google Chat space
export async function listChatSpaces(accessToken: string) {
  const response = await fetch('https://chat.googleapis.com/v1/spaces', {
    method: 'GET',
    headers: { Authorization: `Bearer ${accessToken}` }
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error?.message || 'Failed to list Google Chat spaces');
  }

  const data = await response.json();
  return data.spaces || [];
}

export async function sendChatMessage(accessToken: string, spaceName: string, text: string) {
  const response = await fetch(`https://chat.googleapis.com/v1/${spaceName}/messages`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ text })
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error?.message || 'Failed to send message to Google Chat');
  }

  return response.json();
}

// 9. GOOGLE CONTACTS: Fetch peer contacts list
export async function listGoogleContacts(accessToken: string) {
  const response = await fetch(
    'https://people.googleapis.com/v1/people/me/connections?personFields=names,emailAddresses&pageSize=30',
    {
      method: 'GET',
      headers: { Authorization: `Bearer ${accessToken}` }
    }
  );

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error?.message || 'Failed to fetch Google Contacts');
  }

  const data = await response.json();
  return (data.connections || []).map((conn: any) => {
    const name = conn.names?.[0]?.displayName || 'Anonymous Partner';
    const email = conn.emailAddresses?.[0]?.value || '';
    return { name, email };
  }).filter((c: any) => c.email);
}

// 10. GOOGLE CLASSROOM: Fetch user's active courses
export async function listClassroomCourses(accessToken: string) {
  const response = await fetch('https://classroom.googleapis.com/v1/courses?courseStates=ACTIVE', {
    method: 'GET',
    headers: { Authorization: `Bearer ${accessToken}` }
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error?.message || 'Failed to list Classroom courses');
  }

  const data = await response.json();
  return data.courses || [];
}

// 11. GOOGLE CLASSROOM: Submit progress work to Classroom coursework
export async function createClassroomAnnouncement(accessToken: string, courseId: string, text: string) {
  const response = await fetch(`https://classroom.googleapis.com/v1/courses/${courseId}/announcements`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      text,
      state: 'PUBLISHED'
    })
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error?.message || 'Failed to post assignment announcement in Google Classroom');
  }

  return response.json();
}
