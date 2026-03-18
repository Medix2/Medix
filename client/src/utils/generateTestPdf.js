import { jsPDF } from 'jspdf';

// Brand colors
const TEAL = [0, 100, 100];
const TEAL_LIGHT = [0, 128, 128];
const WHITE = [255, 255, 255];
const GRAY_TEXT = [60, 60, 60];
const GRAY_LIGHT = [180, 180, 180];
const GREEN = [34, 139, 34];

const PAGE_W = 210;
const PAGE_H = 297;
const HEADER_H = 18;
const FOOTER_H = 14;
const CONTENT_MARGIN = 14;

// --- Load image as base64 data URL ---
async function loadImageAsDataUrl(url) {
    try {
        const response = await fetch(url);
        const blob = await response.blob();
        return new Promise((resolve) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result);
            reader.onerror = () => resolve(null);
            reader.readAsDataURL(blob);
        });
    } catch {
        return null;
    }
}

// --- Get image dimensions that fit within maxW x maxH ---
function getScaledDimensions(imgData, maxW, maxH) {
    return new Promise((resolve) => {
        const img = new Image();
        img.onload = () => {
            let w = img.width;
            let h = img.height;
            const ratio = Math.min(maxW / w, maxH / h, 1);
            resolve({ w: w * ratio, h: h * ratio });
        };
        img.onerror = () => resolve({ w: maxW, h: 40 });
        img.src = imgData;
    });
}

function drawPageFrame(doc) {
    // Header bar
    doc.setFillColor(...TEAL);
    doc.rect(0, 0, PAGE_W, HEADER_H, 'F');
    doc.setTextColor(...WHITE);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.text('MEDIX PREP POINT', 6, HEADER_H / 2 + 2.5);
    doc.setFontSize(11);
    doc.text('THE WAY TO SUCCESS', PAGE_W / 2, HEADER_H / 2 + 3, { align: 'center' });
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.text('www.medixprep.com', PAGE_W - 6, HEADER_H / 2 + 2.5, { align: 'right' });

    // Footer bar
    doc.setFillColor(...TEAL);
    doc.rect(0, PAGE_H - FOOTER_H, PAGE_W, FOOTER_H, 'F');
    doc.setTextColor(...WHITE);
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('Whatsapp: 0326-5590305', PAGE_W / 2, PAGE_H - FOOTER_H / 2 + 3, { align: 'center' });

    // Content border
    doc.setDrawColor(...TEAL);
    doc.setLineWidth(0.5);
    doc.rect(CONTENT_MARGIN - 4, HEADER_H, PAGE_W - 2 * (CONTENT_MARGIN - 4), PAGE_H - HEADER_H - FOOTER_H);

    // MEDIX watermark
    doc.setTextColor(200, 200, 200);
    doc.setFontSize(70);
    doc.setFont('helvetica', 'bold');
    doc.setGState(new doc.GState({ opacity: 0.08 }));
    doc.text('MEDIX', PAGE_W / 2, PAGE_H / 2, { align: 'center', angle: 45 });
    doc.setGState(new doc.GState({ opacity: 1 }));
}

function addNewPage(doc) {
    doc.addPage();
    drawPageFrame(doc);
    return HEADER_H + 10;
}

/**
 * Generate a branded PDF for a test (async to support image loading).
 * @param {Object} test - Full test object with populated mcqs
 * @param {'solved' | 'unsolved'} mode
 */
export async function generateTestPdf(test, mode = 'unsolved') {
    const doc = new jsPDF({
        orientation: 'p',
        unit: 'mm',
        format: 'a4',
        encryption: {
            userPermissions: ['print'],
        },
    });
    drawPageFrame(doc);

    const contentLeft = CONTENT_MARGIN;
    const contentRight = PAGE_W - CONTENT_MARGIN;
    const maxWidth = contentRight - contentLeft;
    const maxY = PAGE_H - FOOTER_H - 8;
    const IMG_MAX_W = maxWidth - 10;
    const IMG_MAX_H = 80; // max image height in mm

    let y = HEADER_H + 10;

    // --- Pre-load all images ---
    const mcqs = test.mcqs || [];
    const imageCache = {};

    const imageUrls = [];
    mcqs.forEach((mcq) => {
        if (mcq.questionImage) imageUrls.push(mcq.questionImage);
        if (mode === 'solved' && mcq.explanationImage) imageUrls.push(mcq.explanationImage);
    });

    // Load all images in parallel
    const uniqueUrls = [...new Set(imageUrls)];
    await Promise.all(
        uniqueUrls.map(async (url) => {
            const dataUrl = await loadImageAsDataUrl(url);
            if (dataUrl) {
                const dims = await getScaledDimensions(dataUrl, IMG_MAX_W, IMG_MAX_H);
                imageCache[url] = { dataUrl, ...dims };
            }
        })
    );

    // --- Title ---
    doc.setTextColor(...GRAY_TEXT);
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');

    const titleLines = doc.splitTextToSize(test.name || 'Test', maxWidth);
    titleLines.forEach(line => {
        if (y > maxY) y = addNewPage(doc);
        doc.text(line, PAGE_W / 2, y, { align: 'center' });
        y += 7;
    });
    y += 2;

    // Test info
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...GRAY_LIGHT);

    const subjects = test.subject?.map(s => s.name).join(', ') || '';
    if (subjects) {
        doc.text(`Subjects: ${subjects}`, PAGE_W / 2, y, { align: 'center' });
        y += 5;
    }

    const totalMcqs = mcqs.length;
    doc.text(`Total MCQs: ${totalMcqs}  |  Duration: ${test.testDuration || '-'} min  |  Mode: ${mode === 'solved' ? 'Solved' : 'Unsolved'}`, PAGE_W / 2, y, { align: 'center' });
    y += 5;

    // Separator
    doc.setDrawColor(...TEAL_LIGHT);
    doc.setLineWidth(0.3);
    doc.line(contentLeft, y, contentRight, y);
    y += 8;

    // --- MCQs ---
    for (let idx = 0; idx < mcqs.length; idx++) {
        const mcq = mcqs[idx];

        if (y > maxY - 30) {
            y = addNewPage(doc);
        }

        // Question number + text
        doc.setTextColor(...GRAY_TEXT);
        doc.setFontSize(10);
        doc.setFont('helvetica', 'bold');
        const qPrefix = `Q${idx + 1}. `;
        const qText = mcq.questionText || '';
        if (qText) {
            const fullQ = qPrefix + qText;
            const qLines = doc.splitTextToSize(fullQ, maxWidth);
            qLines.forEach(line => {
                if (y > maxY) y = addNewPage(doc);
                doc.text(line, contentLeft, y);
                y += 5;
            });
        } else {
            // No text, just show question number
            doc.text(`${qPrefix}`, contentLeft, y);
            y += 5;
        }

        // Question image
        if (mcq.questionImage && imageCache[mcq.questionImage]) {
            const img = imageCache[mcq.questionImage];
            // Check if image fits on current page
            if (y + img.h + 4 > maxY) {
                y = addNewPage(doc);
            }
            try {
                doc.addImage(img.dataUrl, 'JPEG', contentLeft + 2, y, img.w, img.h);
                y += img.h + 4;
            } catch (e) {
                // If image fails to add, show fallback text
                doc.setFontSize(8);
                doc.setTextColor(150, 150, 150);
                doc.text('[Image could not be loaded]', contentLeft + 2, y);
                y += 5;
            }
        }

        y += 1;

        // Options
        const optionLabels = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
        const options = mcq.options || [];
        const correctAnswer = mcq.answer;

        options.forEach((opt, optIdx) => {
            if (y > maxY) y = addNewPage(doc);

            const label = optionLabels[optIdx] || `${optIdx + 1}`;
            const isCorrect = mode === 'solved' && correctAnswer === label;

            if (isCorrect) {
                doc.setFillColor(220, 245, 220);
                doc.roundedRect(contentLeft - 1, y - 3.5, maxWidth + 2, 5.5, 1, 1, 'F');
            }

            doc.setFontSize(9.5);
            doc.setFont('helvetica', isCorrect ? 'bold' : 'normal');
            doc.setTextColor(isCorrect ? GREEN[0] : GRAY_TEXT[0], isCorrect ? GREEN[1] : GRAY_TEXT[1], isCorrect ? GREEN[2] : GRAY_TEXT[2]);

            const optText = `  ${label})  ${opt}`;
            const optLines = doc.splitTextToSize(optText, maxWidth - 4);
            optLines.forEach(line => {
                if (y > maxY) y = addNewPage(doc);
                doc.text(line, contentLeft + 3, y);
                y += 4.5;
            });

            if (isCorrect) {
                doc.setTextColor(...GREEN);
                doc.text('✓', contentLeft, y - 4.5);
            }
        });

        y += 2;

        // Explanation (solved mode only)
        if (mode === 'solved' && mcq.explanation) {
            if (y > maxY - 10) y = addNewPage(doc);

            doc.setFillColor(240, 240, 255);
            const expLines = doc.splitTextToSize(`Explanation: ${mcq.explanation}`, maxWidth - 8);
            const expBlockH = expLines.length * 4 + 4;

            if (y + expBlockH > maxY) y = addNewPage(doc);

            doc.roundedRect(contentLeft, y - 2, maxWidth, expBlockH, 1, 1, 'F');
            doc.setFont('helvetica', 'italic');
            doc.setFontSize(8);
            doc.setTextColor(80, 80, 140);
            let ey = y + 1;
            expLines.forEach(line => {
                doc.text(line, contentLeft + 4, ey);
                ey += 4;
            });
            y += expBlockH + 2;
        }

        // Explanation image (solved mode only)
        if (mode === 'solved' && mcq.explanationImage && imageCache[mcq.explanationImage]) {
            const img = imageCache[mcq.explanationImage];
            if (y + img.h + 4 > maxY) {
                y = addNewPage(doc);
            }
            try {
                doc.addImage(img.dataUrl, 'JPEG', contentLeft + 2, y, img.w, img.h);
                y += img.h + 4;
            } catch (e) {
                // skip
            }
        }

        // MCQ separator
        doc.setDrawColor(220, 220, 220);
        doc.setLineWidth(0.15);
        if (y > maxY) y = addNewPage(doc);
        doc.line(contentLeft, y, contentRight, y);
        y += 6;
    }

    // --- Answer Key (unsolved mode) ---
    if (mode === 'unsolved' && mcqs.length > 0) {
        y = addNewPage(doc);

        doc.setTextColor(...TEAL);
        doc.setFontSize(14);
        doc.setFont('helvetica', 'bold');
        doc.text('ANSWER KEY', PAGE_W / 2, y, { align: 'center' });
        y += 10;

        doc.setFontSize(9);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(...GRAY_TEXT);

        const colWidth = maxWidth / 4;
        let col = 0;

        mcqs.forEach((mcq, idx) => {
            if (y > maxY) {
                y = addNewPage(doc);
                y += 6;
                col = 0;
            }

            const x = contentLeft + col * colWidth;
            doc.setFont('helvetica', 'bold');
            doc.text(`${idx + 1}.`, x, y);
            doc.setFont('helvetica', 'normal');
            doc.text(` ${mcq.answer || '-'}`, x + 8, y);

            col++;
            if (col >= 4) {
                col = 0;
                y += 6;
            }
        });
    }

    // Save
    const safeName = (test.name || 'test').replace(/[^a-zA-Z0-9]/g, '_');
    doc.save(`${safeName}_${mode}.pdf`);
}
