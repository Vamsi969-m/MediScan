const { analyzeMedicineImages } = require("../services/geminiService.js");

const analyzeImages=async(req,res)=>{
    try{
        if(!req.files || req.files.length==0){
        return res.status(400).json({
                success:false,
                message:"Upload at least one Image"
            })
        }

        console.log(`Received ${req.files.length} image(s)`);

        const result=await analyzeMedicineImages(req.files);

        if(!result.identified){
            return res.status(200).json({
                success:false,
                identified:false,
                message:"Medicines are not identified Please upload clear images",
                data:null
            });
        }

        return res.status(200).json({
            success:true,
            identified:true,
            message:"Identified Successfully",
            data:result
        });
    }
    catch(err){
        const isGeminiConfigurationError =
            err.message === "GEMINI_API_KEY is not configured.";
        return res.status(isGeminiConfigurationError ? 500 : 502).json({
            success:false,
            message:err.message
        })
    }
}

module.exports=analyzeImages;