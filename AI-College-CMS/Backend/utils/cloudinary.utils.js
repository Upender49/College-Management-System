const cloudinary = require('cloudinary').v2;
const fs = require('fs');


exports.uploadFileToCloud = async (path) => {
  const options = {
    use_filename: true,
    unique_filename: false,
    overwrite: true,
    resource_type: 'auto',
  }
  try {
    const response = await cloudinary.uploader.upload(path , options);
    console.log("Done Uploading");
    if(response) {
      return {
        status: true,
        url: response.url
      }
    }else {
      return { 
        status: false,
        url: null
      }
    }
  }catch(e) {
    console.log(e);
    return { 
      status: false,
      url: null
    }
  }finally {
    fs.unlinkSync(path);
    console.log("Sucessfully unlinked the file in path " + path);
  }
}

exports.deleteFileFromCloudinary = async (url) => {
  try {
    const result = await cloudinary.uploader.destroy(url, {
      resource_type: 'auto',
    });
    if(result) {
      return true;
    }else {
      return false;
    }
  }catch(e) {
    console.log(e);
    return false;
  }

}