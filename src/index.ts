#!/usr/bin/env node
import { runInteractiveCLI } from './cli.js';

runInteractiveCLI().catch((error) => {
    console.error('Fatal error:', error);
    process.exit(1);
});
