const PromoCode = require('../Models/PromoCodeModel');

// Create promo code (admin)
const createPromoCode = async (req, res) => {
    try {
        const { code, name, email } = req.body;
        if (!code || !name || !email) {
            return res.status(400).json({ success: false, message: 'Code, name, and email are required' });
        }

        const existing = await PromoCode.findOne({ code: code.toUpperCase() });
        if (existing) {
            return res.status(200).json({ success: false, message: 'Promo code already exists' });
        }

        const promoCode = await new PromoCode({
            code: code.toUpperCase(),
            name,
            email,
        }).save();

        res.status(201).json({ success: true, message: 'Promo code created', promoCode });
    } catch (error) {
        console.error('Error creating promo code:', error);
        res.status(500).json({ success: false, message: 'Error creating promo code' });
    }
};

// Get all promo codes with usage counts (admin)
const getAllPromoCodes = async (req, res) => {
    try {
        const userModel = require('../Models/UserModel');
        const promoCodes = await PromoCode.find().sort({ createdAt: -1 }).lean();

        // Get counts of users per promo code in one query
        const usageCounts = await userModel.aggregate([
            { $match: { promo: { $exists: true, $ne: '' } } },
            { $group: { _id: { $toUpper: '$promo' }, count: { $sum: 1 } } }
        ]);

        const countMap = {};
        usageCounts.forEach(u => { countMap[u._id] = u.count; });

        const promoCodesWithCount = promoCodes.map(pc => ({
            ...pc,
            usageCount: countMap[pc.code] || 0,
        }));

        res.status(200).json({ success: true, promoCodes: promoCodesWithCount });
    } catch (error) {
        console.error('Error fetching promo codes:', error);
        res.status(500).json({ success: false, message: 'Error fetching promo codes' });
    }
};

// Get active promo codes only (public - for registration dropdown)
const getActivePromoCodes = async (req, res) => {
    try {
        const promoCodes = await PromoCode.find({ active: true }).select('code name').sort({ name: 1 });
        res.status(200).json({ success: true, promoCodes });
    } catch (error) {
        console.error('Error fetching active promo codes:', error);
        res.status(500).json({ success: false, message: 'Error fetching promo codes' });
    }
};

// Update promo code (admin)
const updatePromoCode = async (req, res) => {
    try {
        const { id } = req.params;
        const { code, name, email, active } = req.body;
        const updateData = {};

        if (code !== undefined) updateData.code = code.toUpperCase();
        if (name !== undefined) updateData.name = name;
        if (email !== undefined) updateData.email = email;
        if (active !== undefined) updateData.active = active;

        const promoCode = await PromoCode.findByIdAndUpdate(id, updateData, { new: true });
        if (!promoCode) return res.status(404).json({ success: false, message: 'Promo code not found' });

        res.status(200).json({ success: true, message: 'Promo code updated', promoCode });
    } catch (error) {
        console.error('Error updating promo code:', error);
        res.status(500).json({ success: false, message: 'Error updating promo code' });
    }
};

// Delete promo code (admin)
const deletePromoCode = async (req, res) => {
    try {
        const { id } = req.params;
        await PromoCode.findByIdAndDelete(id);
        res.status(200).json({ success: true, message: 'Promo code deleted' });
    } catch (error) {
        console.error('Error deleting promo code:', error);
        res.status(500).json({ success: false, message: 'Error deleting promo code' });
    }
};

module.exports = { createPromoCode, getAllPromoCodes, getActivePromoCodes, updatePromoCode, deletePromoCode };
