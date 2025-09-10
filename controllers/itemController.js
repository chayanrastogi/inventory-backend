const Item = require('../models/Item');

exports.createItem = async (req, res) => {
  try {
    const { name, description, quantity, category, image } = req.body;
    if (!name) return res.status(400).json({ message: 'Name is required' });

    const item = new Item({ name, description, quantity, category, image, createdBy: req.user.id });
    await item.save();
    res.json(item);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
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
    const { name, description, quantity, category, image } = req.body;
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Item not found' });
    if (item.createdBy.toString() !== req.user.id) return res.status(403).json({ message: 'Access denied' });

    item.name = name ?? item.name;
    item.description = description ?? item.description;
    item.quantity = quantity ?? item.quantity;
    item.category = category ?? item.category;
    item.image = image ?? item.image;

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
