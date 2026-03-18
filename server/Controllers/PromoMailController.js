const User = require('../Models/UserModel');
const Subscription = require('../Models/SubscriptionModel');
const { sendBulkEmails } = require('../Utils/emailService');

/**
 * Build a styled HTML email template
 */
const buildEmailHtml = (subject, messageBody, imageUrl) => {
    // Convert newlines to <br> for plain text messages
    const formattedBody = messageBody.replace(/\n/g, '<br>');
    const imageBlock = imageUrl
        ? `<div style="margin:20px 0;text-align:center;"><img src="${imageUrl}" alt="Promotional Image" style="max-width:100%;height:auto;border-radius:12px;" /></div>`
        : '';

    return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin:0;padding:0;background-color:#f8fafc;font-family:'Segoe UI',Tahoma,Geneva,Verdana,sans-serif;">
    <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#f8fafc;padding:32px 16px;">
        <tr>
            <td align="center">
                <table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">
                    <!-- Header -->
                    <tr>
                        <td style="background:linear-gradient(135deg,#f43f5e,#8b5cf6);padding:28px 32px;text-align:center;">
                            <h1 style="margin:0;color:#ffffff;font-size:22px;font-weight:700;letter-spacing:0.5px;">
                                Medix Prep Point
                            </h1>
                        </td>
                    </tr>
                    <!-- Body -->
                    <tr>
                        <td style="padding:32px;">
                            <h2 style="margin:0 0 16px;color:#0f172a;font-size:20px;font-weight:700;">
                                ${subject}
                            </h2>
                            ${imageBlock}
                            <div style="color:#334155;font-size:15px;line-height:1.7;">
                                ${formattedBody}
                            </div>
                        </td>
                    </tr>
                    <!-- Footer -->
                    <tr>
                        <td style="padding:20px 32px;background:#f1f5f9;text-align:center;border-top:1px solid #e2e8f0;">
                            <p style="margin:0;color:#94a3b8;font-size:12px;">
                                © ${new Date().getFullYear()} Medix Prep Point. All rights reserved.
                            </p>
                            <p style="margin:4px 0 0;color:#94a3b8;font-size:11px;">
                                You received this email because you are registered on Medix Prep Point.
                            </p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>`;
};

/**
 * Get filtered user emails based on filter type
 */
const getFilteredUsers = async (filterType, subscriptionIds = []) => {
    let query = { role: { $ne: 1 } }; // Exclude admins

    if (filterType === 'subscribed' && subscriptionIds.length > 0) {
        query['subscriptions'] = {
            $elemMatch: {
                subscriptionId: { $in: subscriptionIds },
                active: true,
            }
        };
    } else if (filterType === 'no-subscription') {
        query['$or'] = [
            { subscriptions: { $size: 0 } },
            { subscriptions: { $not: { $elemMatch: { active: true } } } },
        ];
    }

    const users = await User.find(query)
        .select('name email subscriptions')
        .populate('subscriptions.subscriptionId', 'name')
        .lean();
    return users;
};

/**
 * POST /api/v1/promo-mail/preview
 * Returns recipient details matching the filter (no email sent)
 */
const previewRecipients = async (req, res) => {
    try {
        const { filterType, subscriptionIds } = req.body;

        if (!filterType) {
            return res.status(400).json({ success: false, message: 'filterType is required' });
        }

        const users = await getFilteredUsers(filterType, subscriptionIds);

        const recipients = users
            .filter(u => u.email)
            .map(u => ({
                name: u.name,
                email: u.email,
                subscriptions: (u.subscriptions || [])
                    .filter(s => s.active && s.subscriptionId?.name)
                    .map(s => s.subscriptionId.name),
            }));

        res.status(200).json({
            success: true,
            count: recipients.length,
            recipients,
        });
    } catch (error) {
        console.error('Preview error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};

/**
 * POST /api/v1/promo-mail/send
 * Send promotional email to filtered users
 */
const sendPromoMail = async (req, res) => {
    try {
        const { subject, message, imageUrl, filterType, subscriptionIds, selectedEmails: manualEmails } = req.body;

        if (!subject || !message || !filterType) {
            return res.status(400).json({
                success: false,
                message: 'subject, message, and filterType are required',
            });
        }

        let emails;
        if (Array.isArray(manualEmails) && manualEmails.length > 0) {
            // Use the hand-picked emails from the preview selection
            emails = manualEmails;
        } else {
            const users = await getFilteredUsers(filterType, subscriptionIds);
            emails = users.map(u => u.email).filter(Boolean);
        }

        if (emails.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'No users match the selected filter.',
            });
        }

        const htmlBody = buildEmailHtml(subject, message, imageUrl);
        const { sentCount, failedCount, errors } = await sendBulkEmails(emails, subject, htmlBody);

        res.status(200).json({
            success: true,
            sentCount,
            failedCount,
            totalRecipients: emails.length,
            message: `Successfully sent ${sentCount} email(s).${failedCount > 0 ? ` ${failedCount} failed.` : ''}`,
        });
    } catch (error) {
        console.error('Send promo mail error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = { previewRecipients, sendPromoMail };
