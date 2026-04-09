const multer = require('multer');
const fs = require('fs');
const path = require('path');


const storage = multer.diskStorage({
  destination: function (req, file , cb) {
    cb(null, path.join(process.cwd() , 'uploads'));
  },
  filename: function (req,file, cb) {
    const date = Date.now();
    const filename = file.originalname.split('.')[0] + '-' + date + path.extname(file.originalname);
    cb(null , filename);
  }
});

module.exports = multer({storage});