const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const userModel = require('./schemas/users');

mongoose.connect('mongodb://localhost:27017/NNPTUD-C6').then(async () => {
    try {
        const salt = bcrypt.genSaltSync(10);
        const passwordHash = bcrypt.hashSync('123', salt);
        
        await userModel.updateMany(
            { username: { $in: ['user01', 'user02'] } },
            { $set: { password: passwordHash } }
        );
        
        console.log('Successfully updated passwords for user01 and user02 to "123"');
    } catch (err) {
        console.error(err);
    } finally {
        process.exit(0);
    }
});
