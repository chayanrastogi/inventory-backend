const Item = require('../models/Item');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Configure multer for file storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadsDir = path.join(__dirname, '..', 'uploads');
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'item-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed!'), false);
    }
  }
});

// Middleware to handle single image upload
const uploadImage = upload.single('image');

exports.createItem = async (req, res) => {
  // Handle image upload first
  uploadImage(req, res, async (err) => {
    if (err) {
      return res.status(400).json({ message: err.message });
    }

    try {
      const { name, description, quantity, category } = req.body;
      if (!name) return res.status(400).json({ message: 'Name is required' });

      let imageUrl = '';
      if (req.file) {
        imageUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
      }

      const item = new Item({ 
        name, 
        description, 
        quantity, 
        category, 
        image: imageUrl, 
        createdBy: req.user.id 
      });
      
      await item.save();
      res.json(item);
    } catch (err) {
      console.error(err.message);
      res.status(500).send('Server error');
    }
  });
};

exports.updateItem = async (req, res) => {
  // Handle image upload first
  uploadImage(req, res, async (err) => {
    if (err) {
      return res.status(400).json({ message: err.message });
    }

    try {
      const { name, description, quantity, category } = req.body;
      const item = await Item.findById(req.params.id);
      
      if (!item) return res.status(404).json({ message: 'Item not found' });
      if (item.createdBy.toString() !== req.user.id) return res.status(403).json({ message: 'Access denied' });

      // Update image if a new one was uploaded
      if (req.file) {
        // Delete old image if it exists
        if (item.image) {
          const oldImagePath = item.image.split('/uploads/')[1];
          if (oldImagePath) {
            fs.unlink(path.join(__dirname, '..', 'uploads', oldImagePath), (err) => {
              if (err) console.error('Error deleting old image:', err);
            });
          }
        }
        
        item.image = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
      }

      item.name = name ?? item.name;
      item.description = description ?? item.description;
      item.quantity = quantity ?? item.quantity;
      item.category = category ?? item.category;

      await item.save();
      res.json(item);
    } catch (err) {
      console.error(err.message);
      res.status(500).send('Server error');
    }
  });
};

exports.getItems = async (req, res) => {
  try {
    const { search, category, page = 1, limit = 10 } = req.query;
    const query = { createdBy: req.user.id };
    if (search) query.name = { $regex: search, $options: 'i' };
    if (category) query.category = category;

    const skip = (Number(page) - 1) * Number(limit);
    const [items, total] = await Promise.all([
      Item.find(query).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
      Item.countDocuments(query)
    ]);
    res.json({ items, total, page: Number(page), limit: Number(limit) });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};

exports.getCategories = async (req, res) => {
  try {
    const categories = await Item.distinct('category', { createdBy: req.user.id });
    res.json(categories);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};

exports.getItemById = async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Item not found' });
    if (item.createdBy.toString() !== req.user.id) return res.status(403).json({ message: 'Access denied' });
    res.json(item);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};

exports.updateItem = async (req, res) => {
  try {
    const { name, description, quantity, category } = req.body;
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Item not found' });
    if (item.createdBy.toString() !== req.user.id) return res.status(403).json({ message: 'Access denied' });

    let image = item.image;
    if (req.file) {
      image = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
    }

    item.name = name ?? item.name;
    item.description = description ?? item.description;
    item.quantity = quantity ?? item.quantity;
    item.category = category ?? item.category;
    item.image = image;

    await item.save();
    res.json(item);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};

exports.deleteItem = async (req, res) => {
  try {
    const item = await Item.findByIdAndDelete(req.params.id);
    res.json({ message: 'Item removed' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};
