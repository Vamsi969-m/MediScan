const multer=require("multer");

const storage=multer.memoryStorage();

const fileFilter=(req,file,cb)=>{
    const allowedType=[
        "image/jpeg",
        "image/png",
        "image/webp"
    ];

    if(allowedType.includes(file.mimetype)){
        cb(null,true);
    }
    else{
        cb(new Error("Only JPG, PNG and WEBP are allowed"));
    }
}

const upload=multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 8 * 1024 * 1024, // 8 MB per image
        files: 5
    }
});

module.exports=upload;