const express = require('express');
const fs = require('fs');
const app = express();
const filePath = 'data.json';

app.use(express.json());
app.use(express.static('public')); // phục vụ index.html, script.js, style.css

// API tìm kiếm
app.get('/search', (req, res) => {
  const keyword = (req.query.q || "").toLowerCase();
  if (!fs.existsSync(filePath)) return res.json([]);

  let data = JSON.parse(fs.readFileSync(filePath, 'utf8'));

  if (keyword) {
    // Lọc theo tên ổ cứng hoặc tên người
    data = data.map(diskObj => ({
      disk: diskObj.disk,
      entries: diskObj.entries.filter(e =>
        diskObj.disk.toLowerCase().includes(keyword) ||
        e.name.toLowerCase().includes(keyword)
      )
    })).filter(diskObj => diskObj.entries.length > 0);
  }

  res.json(data);
});
// API đọc dữ liệu
app.get('/data', (req, res) => {
  if (!fs.existsSync(filePath)) return res.json([]);
  const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  res.json(data);
});

// API thêm dữ liệu
app.post('/data', (req, res) => {
  const { disk, name, datetime } = req.body;
  let data = fs.existsSync(filePath) ? JSON.parse(fs.readFileSync(filePath, 'utf8')) : [];

  let diskObj = data.find(d => d.disk === disk);
  if (!diskObj) {
    diskObj = { disk, entries: [] };
    data.push(diskObj);
  }
  diskObj.entries.push({ name, datetime });

  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
  res.json({ success: true });
});
// API ghim dữ liệu
app.post('/pin', (req, res) => {
  const { disk, name, datetime, status } = req.body;
  let data = fs.existsSync(filePath) ? JSON.parse(fs.readFileSync(filePath, 'utf8')) : [];

  data.forEach(diskObj => {
    diskObj.entries.forEach(entry => {
      if (entry.name === name && entry.datetime === datetime && diskObj.disk === disk) {
        // nếu chưa có status thì tạo mới
        if (typeof entry.status === 'undefined') {
          entry.status = 0;
        }
        entry.status = status; // cập nhật trạng thái
      }
    });
  });

  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
  res.json({ success: true });
});

// API xóa dữ liệu
app.delete('/data', (req, res) => {
  const { disk, name, datetime } = req.body;
  let data = fs.existsSync(filePath) ? JSON.parse(fs.readFileSync(filePath, 'utf8')) : [];

  let diskObj = data.find(d => d.disk === disk);
  if (diskObj) {
    diskObj.entries = diskObj.entries.filter(e => !(e.name === name && e.datetime === datetime));
    if (diskObj.entries.length === 0) {
      data = data.filter(d => d.disk !== disk);
    }
  }

  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
  res.json({ success: true });
});

// API xóa sạch
app.delete('/clear', (req, res) => {
  fs.writeFileSync(filePath, JSON.stringify([], null, 2), 'utf8');
  res.json({ success: true });
});

app.listen(3000, () => console.log('Server chạy ở http://localhost:3000'));