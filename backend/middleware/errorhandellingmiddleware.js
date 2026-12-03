const errormiddleware = (err, req, res, next)=>{
    const stattuscode=err.statuscode || 500;
    res.status(statuscode).json({
        success:false,
        message:err.message || "internal server error"
});

}
module.exports=errormiddleware;