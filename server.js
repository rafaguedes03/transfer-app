const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const os = require('os');
const cors = require('cors');

const app = express();

const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use(express.static('public'));
app.use('/uploads', express.static('uploads'));

if (!fs.existsSync('uploads')) {
    fs.mkdirSync('uploads');
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },

    filename: (req, file, cb) => {
        const uniqueName = `${Date.now()}-${file.originalname}`;
        cb(null, uniqueName);
    }
});

const upload = multer({
    storage,
    limits: {
        fileSize: 1024 * 1024 * 1024 // 1GB
    }
});

app.post('/upload', upload.array('files'), (req, res) => {
    try {
        const uploadedFiles = req.files.map(file => ({
            name: file.filename,
            originalName: file.originalname,
            size: file.size
        }));

        res.json({
            success: true,
            files: uploadedFiles
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Erro ao enviar arquivos'
        });
    }
});

app.get('/files', (req, res) => {
    try {

        const files = fs.readdirSync('uploads');

        const fileData = files.map(file => {

            const filePath = path.join('uploads', file);
            const stats = fs.statSync(filePath);

            return {
                name: file,
                size: stats.size,
                createdAt: stats.birthtime
            };
        });

        res.json(fileData);

    } catch (error) {
        res.status(500).json({
            message: 'Erro ao listar arquivos'
        });
    }
});

function getLocalIP() {

    const interfaces = os.networkInterfaces();

    for (const interfaceName in interfaces) {

        for (const network of interfaces[interfaceName]) {

            if (
                network.family === 'IPv4' &&
                !network.internal
            ) {
                return network.address;
            }
        }
    }

    return 'localhost';
}

app.listen(PORT, '0.0.0.0', () => {

    const ip = getLocalIP();

    console.log('\n===================================');
    console.log('SERVIDOR INICIADO');
    console.log('===================================');

    console.log(`\nLocal:`);
    console.log(`http://localhost:${PORT}`);

    console.log(`\nRede Local:`);
    console.log(`http://${ip}:${PORT}`);

    console.log('\n===================================\n');
});