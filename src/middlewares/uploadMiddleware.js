const multer = require("multer");

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  },
});

const fileFilter = (req, file, cb) => {
  // Accept only image files
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    // Tag with a 4xx status so the terminal error handler in index.js can
    // reject the client request cleanly instead of replying 500.
    const err = new Error('Only image files are allowed!');
    err.status = 400;
    cb(err, false);
  }
};

// Max image size accepted: 10MB.
// Kept below the 20mb express body limit and nginx client_max_body_size so
// this layer - not the proxy - is the one that rejects oversized uploads, which
// keeps the rejection inside Express where our error handler can attach CORS
// headers. A 413 raised by nginx arrives header-less and surfaces in the
// browser as a bogus CORS error.
const MAX_IMAGE_BYTES = 10 * 1024 * 1024;

const upload = multer({ 
  storage,
  limits: {
    fileSize: MAX_IMAGE_BYTES,
  },
  fileFilter
});

module.exports = upload;