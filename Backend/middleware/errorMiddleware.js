const errorHandler = (err, req, res, next) => { // eslint-disable-line no-unused-vars
    res.status(err.statusCode || 500).json({
        message: err.message || "Internal server error"
    })
}

module.exports = errorHandler
