var express = require("express");
var router = express.Router();
let { checkLogin } = require('../utils/authHandler');
let { uploadFile } = require('../utils/upload');
let messageController = require("../controllers/messages");

// Lấy message cuối cùng của mỗi user mà user hiện tại nhắn tin hoặc user khác nhắn
router.get("/", checkLogin, async function (req, res, next) {
    try {
        let messages = await messageController.getLastMessages(req.user._id);
        res.send(messages);
    } catch (err) {
        res.status(500).send({ message: err.message });
    }
});

// Lấy toàn bộ message giữa user hiện tại và target userID
router.get("/:userID", checkLogin, async function (req, res, next) {
    try {
        let messages = await messageController.getMessagesBetweenUsers(req.user._id, req.params.userID);
        res.send(messages);
    } catch (err) {
        res.status(500).send({ message: err.message });
    }
});

// Post nội dung tin nhắn
router.post("/", checkLogin, uploadFile.single("file"), async function (req, res, next) {
    try {
        let toUserId = req.body.to;
        if (!toUserId) {
            return res.status(400).send({ message: "Missing 'to' user ID" });
        }
        
        let message = await messageController.createMessage(
            req.user._id,
            toUserId,
            req.file,
            req.body.text
        );
        res.send(message);
    } catch (err) {
        res.status(500).send({ message: err.message });
    }
});

module.exports = router;
