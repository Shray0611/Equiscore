import fs from 'fs';
import csv from 'csv-parser'; 

const inputFile = 'EQUITY_L.csv'; 
const outputFile = 'tickers.csv';

const writeStream = fs.createWriteStream(outputFile);
writeStream.write('Ticker,Name,Sector\n');

console.log("⏳ Formatting official NSE tickers for Yahoo Finance...");

fs.createReadStream(inputFile)
    .pipe(csv())
    .on('data', (row) => {
        if (row['SYMBOL'] && row['NAME OF COMPANY'] && row[' SERIES'].trim() === 'EQ') {
            const cleanSymbol = row['SYMBOL'].trim();
            const cleanName = row['NAME OF COMPANY'].trim().replace(/,/g, ''); 
            const yahooTicker = `${cleanSymbol}.NS`;
            
            writeStream.write(`${yahooTicker},${cleanName},General\n`);
        }
    })
    .on('end', () => {
        console.log(`✅ Success! Formatted tickers saved to ${outputFile}.`);
        writeStream.end();
    });