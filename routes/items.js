const express = require('express');
const router = express.Router();
const auth = require('../middlewares/auth');
const itemController = require('../controllers/itemController');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const uploadsDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// multer setup
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, '..', 'uploads'));
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname);
    cb(null, Date.now() + ext);
  }
});
const upload = multer({ storage });

// CRUD
router.post('/', auth, upload.single('image'), itemController.createItem);
router.get('/', auth, itemController.getItems); // supports ?search=&category=&page=&limit=
router.get('/categories', auth, itemController.getCategories); // distinct categories
router.get('/:id', auth, itemController.getItemById);
router.put('/:id', auth, upload.single('image'), itemController.updateItem);
router.delete('/:id', auth, itemController.deleteItem);

// upload image
router.post('/upload', auth, upload.single('image'), (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'No file uploaded' });
  const fullUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
  res.json({ url: fullUrl });
});

module.exports = router;
