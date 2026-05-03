import fs from 'fs';
import path from 'path';
import yaml from 'js-yaml';
import Ajv from 'ajv';
import schema from '../schemas/runbook-schema.json';
import { Runbook } from './types';

const ajv = new Ajv({ useDefaults: true, allErrors: true });
const validate = ajv.compile(schema);

export class RunbookLoader {
  static loadFromFile(filePath: string): Runbook {
    const content = fs.readFileSync(filePath, 'utf8');
    const data = yaml.load(content);

    if (!validate(data)) {
      const errors = validate.errors?.map(e => `${e.instancePath} ${e.message}`).join(', ');
      throw new Error(`Invalid runbook definition in ${filePath}: ${errors}`);
    }

    return data as Runbook;
  }

  static loadDirectory(dirPath: string): Runbook[] {
    const files = fs.readdirSync(dirPath);
    const runbooks: Runbook[] = [];

    for (const file of files) {
      if (file.endsWith('.yaml') || file.endsWith('.yml')) {
        try {
          runbooks.push(this.loadFromFile(path.join(dirPath, file)));
        } catch (error: any) {
          console.error(`Failed to load runbook ${file}: ${error.message}`);
        }
      }
    }

    return runbooks;
  }
}
