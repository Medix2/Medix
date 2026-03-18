const transporter = require('../Config/email');

/**
 * Send bulk emails in batches to avoid SMTP throttle
 * @param {string[]} recipients - Array of email addresses
 * @param {string} subject - Email subject
 * @param {string} htmlBody - Email HTML body
 * @param {number} batchSize - Emails per batch (default 10)
 * @returns {{ sentCount: number, failedCount: number, errors: string[] }}
 */
const sendBulkEmails = async (recipients, subject, htmlBody, batchSize = 10) => {
    let sentCount = 0;
    let failedCount = 0;
    const errors = [];

    console.log(`[PromoMail] Starting bulk send to ${recipients.length} recipient(s)...`);

    for (let i = 0; i < recipients.length; i += batchSize) {
        const batch = recipients.slice(i, i + batchSize);
        console.log(`[PromoMail] Sending batch ${Math.floor(i / batchSize) + 1} (${batch.length} emails)...`);

        const results = await Promise.allSettled(
            batch.map(email =>
                transporter.sendMail({
                    from: `"Medix Prep Point" <${process.env.EMAIL_USER}>`,
                    to: email,
                    subject,
                    html: htmlBody,
                })
            )
        );

        results.forEach((result, idx) => {
            if (result.status === 'fulfilled') {
                sentCount++;
                console.log(`[PromoMail] ✓ Sent to ${batch[idx]}`);
            } else {
                failedCount++;
                const errMsg = result.reason?.message || 'Unknown error';
                errors.push(`${batch[idx]}: ${errMsg}`);
                console.error(`[PromoMail] ✗ Failed ${batch[idx]}: ${errMsg}`);
            }
        });

        // Wait 1s between batches to avoid throttle
        if (i + batchSize < recipients.length) {
            await new Promise(resolve => setTimeout(resolve, 1000));
        }
    }

    console.log(`[PromoMail] Done. Sent: ${sentCount}, Failed: ${failedCount}`);
    return { sentCount, failedCount, errors };
};

module.exports = { sendBulkEmails };
