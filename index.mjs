import express from 'express';
import fs from 'fs';
import path from 'path';
import { processInputFolder } from './modules/domain-process-input-folder.service.mjs';
import { getExpendituresHtml } from './modules/expenditures-presentation.domain.module.mjs';
import { mapToFamiliesHtml } from './modules/map-to-families.domain.module.mjs';
import { getFamiliesListHtml } from './modules/families-list.domain.module.mjs';
import { getFamiliesHtml } from './modules/add-families-presentation.domain.module.mjs';

const app = express();
const port = 3000;

const inputFolder = path.resolve('./092025/');
const outputFolder = path.resolve('./output');

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/', async (req, res) => {
    try {
        await processInputFolder(inputFolder, outputFolder);
        const html = await getExpendituresHtml(outputFolder);
        res.setHeader('Content-Type', 'text/html');
        res.send(html);
    } catch (error) {
        console.error(error);
        res.status(500).send(error.message || 'Internal server error.');
    }
});

app.get('/map-to-families', async (req, res) => {
    try {
        await processInputFolder(inputFolder, outputFolder);
        const html = await mapToFamiliesHtml(outputFolder);
        res.setHeader('Content-Type', 'text/html');
        res.send(html);
    } catch (error) {
        console.error(error);
        res.status(500).send(error.message || 'Internal server error.');
    }
});

app.get('/families-list', async (req, res) => {
    try {
        await processInputFolder(inputFolder, outputFolder);
        const html = await getFamiliesListHtml(outputFolder);
        res.setHeader('Content-Type', 'text/html');
        res.send(html);
    } catch (error) {
        console.error(error);
        res.status(500).send(error.message || 'Internal server error.');
    }
});

app.get('/families', async (req, res) => {
    try {
        const html = await getFamiliesHtml();
        res.setHeader('Content-Type', 'text/html');
        res.send(html);
    } catch (error) {
        console.error(error);
        res.status(500).send(error.message || 'Internal server error.');
    }
});

// Handle add family from UI form
app.post('/families', async (req, res) => {
    try {
        //TODO: extract to domain module
        const { familyName } = req.body || {};
        // TODO: validation with 400 is not required, throw an exception or smothing
        if (!familyName || typeof familyName !== 'string') {
            return res.status(400).send('familyName is required');
        }
        //TODO: read to data in seperate module
        const familiesDir = path.join(process.cwd(), 'expenditure-families');
        const familiesPath = path.join(familiesDir, 'expenditure-families.json');
        //TODO io ops in seperate module
        if (!fs.existsSync(familiesDir)) {
            await fs.promises.mkdir(familiesDir, { recursive: true });
        }
        let families = [];
        if (fs.existsSync(familiesPath)) {
            families = JSON.parse(await fs.promises.readFile(familiesPath, 'utf8'));
        }
        //TODO: throw exception
        if (families.some(f => f['family-name'] === familyName)) {
            // Already exists, just redirect back
            return res.redirect(303, '/families');
        }
        families.push({ 'family-name': familyName, 'family-members': [] });
        await fs.promises.writeFile(familiesPath, JSON.stringify(families, null, 2), 'utf8');
        return res.redirect(303, '/families');
    } catch (error) {
        console.error(error);
        return res.status(500).send(error.message || 'Internal server error.');
    }
});

app.post('/api/map-merchant-to-family', async (req, res) => {
    const { merchant, family } = req.body;
    if (!merchant || !family) {
        return res.status(400).json({ error: 'Missing merchant or family' });
    }
    const familiesPath = path.join(process.cwd(), 'expenditure-families', 'expenditure-families.json');
    let families = [];
    try {
        if (fs.existsSync(familiesPath)) {
            families = JSON.parse(await fs.promises.readFile(familiesPath, 'utf8'));
        }
        let familyObj = families.find(f => f['family-name'] === family);
        if (!familyObj) {
            familyObj = { 'family-name': family, 'family-members': [] };
            families.push(familyObj);
        }
        // Ensure family-members is an array (normalize any legacy data)
        if (!Array.isArray(familyObj['family-members'])) {
            if (typeof familyObj['family-members'] === 'string' && familyObj['family-members']) {
                familyObj['family-members'] = familyObj['family-members'].split(',').map(m => m.trim()).filter(Boolean);
            } else if (familyObj['family-members']) {
                familyObj['family-members'] = [String(familyObj['family-members']).trim()];
            } else {
                familyObj['family-members'] = [];
            }
        }
        if (!familyObj['family-members'].includes(merchant)) {
            familyObj['family-members'].push(merchant);
        }
        await fs.promises.writeFile(familiesPath, JSON.stringify(families, null, 2), 'utf8');
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Create a new family via API
app.post('/api/families', async (req, res) => {
    try {
        const { familyName, members } = req.body || {};
        if (!familyName || typeof familyName !== 'string') {
            return res.status(400).json({ error: 'familyName is required and must be a string' });
        }
        const familiesDir = path.join(process.cwd(), 'expenditure-families');
        const familiesPath = path.join(familiesDir, 'expenditure-families.json');
        // Ensure directory exists
        if (!fs.existsSync(familiesDir)) {
            await fs.promises.mkdir(familiesDir, { recursive: true });
        }
        let families = [];
        if (fs.existsSync(familiesPath)) {
            families = JSON.parse(await fs.promises.readFile(familiesPath, 'utf8'));
        }
        // Prevent duplicates
        if (families.some(f => f['family-name'] === familyName)) {
            return res.status(409).json({ error: 'Family already exists' });
        }
        const normalizedMembers = Array.isArray(members) ? members.filter(Boolean) : [];
        families.push({ 'family-name': familyName, 'family-members': normalizedMembers });
        await fs.promises.writeFile(familiesPath, JSON.stringify(families, null, 2), 'utf8');
        return res.status(201).json({ success: true });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: error.message || 'Internal server error.' });
    }
});

app.listen(port, () => {
    console.log(`App listening at http://localhost:${port}`);
});