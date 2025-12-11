import { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { config } from '../config';

const configPath = path.join(process.cwd(), 'config.json');

export const ConfigController = {
    getConfig: async (req: Request, res: Response) => {
        try {
            if (fs.existsSync(configPath)) {
                const fileContent = fs.readFileSync(configPath, 'utf-8');
                const jsonConfig = JSON.parse(fileContent);
                res.status(200).json(jsonConfig);
            } else {
                res.status(404).json({ message: 'Config file not found' });
            }
        } catch (error) {
            console.error('Error reading config:', error);
            res.status(500).json({ message: 'Error reading configuration' });
        }
    },

    updateConfig: async (req: Request, res: Response) => {
        try {
            const newConfig = req.body;
            // Basic validation could go here
            fs.writeFileSync(configPath, JSON.stringify(newConfig, null, 2));
            res.status(200).json({ message: 'Configuration updated successfully', config: newConfig });
        } catch (error) {
            console.error('Error writing config:', error);
            res.status(500).json({ message: 'Error updating configuration' });
        }
    }
};
