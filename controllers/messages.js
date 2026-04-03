let messageModel = require('../schemas/messages');
let mongoose = require('mongoose');

module.exports = {
    getMessagesBetweenUsers: async (currentUserId, targetUserId) => {
        return await messageModel.find({
            $or: [
                { from: currentUserId, to: targetUserId },
                { from: targetUserId, to: currentUserId }
            ]
        }).sort({ createdAt: 1 })
            .populate('from', 'username fullName avatarUrl')
            .populate('to', 'username fullName avatarUrl');
    },

    createMessage: async (currentUserId, toUserId, file, textContent) => {
        let type = 'text';
        let text = textContent;

        if (file) {
            type = 'file';
            text = file.path;
        }

        const newMessage = new messageModel({
            from: currentUserId,
            to: toUserId,
            messageContent: {
                type: type,
                text: text
            }
        });

        await newMessage.save();
        return await messageModel.findById(newMessage._id)
            .populate('from', 'username fullName avatarUrl')
            .populate('to', 'username fullName avatarUrl');
    },

    getLastMessages: async (currentUserId) => {
        const userId = new mongoose.Types.ObjectId(currentUserId);
        
        const latestMessages = await messageModel.aggregate([
            {
                $match: {
                    $or: [
                        { from: userId },
                        { to: userId }
                    ]
                }
            },
            {
                $sort: { createdAt: -1 }
            },
            {
                $group: {
                    _id: {
                        $cond: {
                            if: { $eq: ["$from", userId] },
                            then: "$to",
                            else: "$from"
                        }
                    },
                    lastMessage: { $first: "$$ROOT" }
                }
            }
        ]);
        
        const lastMessagesArray = latestMessages.map(m => m.lastMessage);

        const populatedMessages = await messageModel.populate(lastMessagesArray, [
            { path: 'from', select: 'username fullName avatarUrl' },
            { path: 'to', select: 'username fullName avatarUrl' }
        ]);

        return populatedMessages;
    }
};
