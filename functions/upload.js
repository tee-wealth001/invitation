const { google } = require('googleapis');

exports.handler = async function (event, context) {
    // Only allow POST requests
    if (event.httpMethod !== 'POST') {
        return { 
            statusCode: 405, 
            body: JSON.stringify({ success: false, message: 'Method Not Allowed' })
        };
    }

    // Optional: Add a deadline if you want to close submissions at some point
    // const deadline = new Date('2026-12-31T23:59:00Z');
    // const now = new Date();
    // if (now >= deadline) {
    //     return {
    //         statusCode: 403,
    //         body: JSON.stringify({
    //             success: false,
    //             message: 'Submissions are now closed.',
    //         }),
    //     };
    // }

    try {
        console.log("Function started");

        // Parse the request body
        const { from, message } = JSON.parse(event.body);

        // Validate input
        if (!from || !message) {
            return {
                statusCode: 400,
                body: JSON.stringify({ 
                    success: false, 
                    message: 'Name and message are required' 
                }),
            };
        }

        console.log("Request parsed successfully");

        // Get Google credentials from environment variable
        const credentials = JSON.parse(process.env.GOOGLE_CREDENTIALS);

        if (!credentials) {
            console.log("GOOGLE_CREDENTIALS environment variable is missing");
            return {
                statusCode: 500,
                body: JSON.stringify({ 
                    success: false, 
                    message: 'Server configuration error' 
                }),
            };
        }

        console.log("Credentials parsed successfully");

        // Initialize Google Auth
        const auth = new google.auth.GoogleAuth({
            credentials: credentials,
            scopes: ['https://www.googleapis.com/auth/spreadsheets'],
        });

        const sheets = google.sheets({ version: 'v4', auth });

        const sheetId = process.env.GOOGLE_SHEET_ID;
        const range = 'Sheet1!A:C'; // Columns: Name, Message, Timestamp

        // Prepare the row data
        const timestamp = new Date().toISOString();
        const rowValues = [from, message, timestamp];

        // Append to Google Sheet
        await sheets.spreadsheets.values.append({
            spreadsheetId: sheetId,
            range: range,
            valueInputOption: 'RAW',
            insertDataOption: 'INSERT_ROWS',
            resource: { values: [rowValues] },
        });

        console.log("Wish saved successfully");

        return {
            statusCode: 200,
            body: JSON.stringify({
                success: true,
                message: 'Birthday wish submitted successfully!',
            }),
        };

    } catch (err) {
        console.error('Error submitting wish:', err);
        return {
            statusCode: 500,
            body: JSON.stringify({
                success: false,
                message: 'Failed to submit wish. Please try again.',
            }),
        };
    }
};