import { readData,exists } from './read-data.js';
import { validate } from '../src/utils/validate.js';

const errors=validate(readData(),exists);
if(errors.length){console.error(errors.join('\n'));process.exitCode=1;}
else console.log('Portfolio data and local assets validated.');
