
const CSV_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vTuXFJk8gTDEc9Mw2-TsE-M8PDzUFCyp5QhQ5E_FTn6HJ6uNEoRXECtvRz7km5CfYjPEJ9b2tEJ9iwW/pub?gid=1300267686&single=true&output=csv";

function $(id){return document.getElementById(id);}

function parseCSV(text){
  const rows = text.trim().split('\n').slice(1);
  return rows.map(r => {
    const [date, val] = r.split(',');
    return { date: date, value: parseFloat(val) };
  }).filter(d => !isNaN(d.value));
}

function stats(values){
  const min=Math.min(...values), max=Math.max(...values);
  const avg=values.reduce((a,b)=>a+b,0)/values.length;
  return {min,max,avg};
}

async function loadData(){
  const res = await fetch(CSV_URL, {cache:'no-store'});
  const text = await res.text();
  return parseCSV(text);
}

async function init(){
  $('status').textContent='Updating from Google Sheets…';
  const series = await loadData();
  if(!series.length) return;

  const values = series.map(d=>d.value);
  const s = stats(values);
  const last = series[series.length-1];

  $('latestVal').textContent = last.value.toFixed(1)+'%';
  $('latestDate').textContent = last.date;
  $('avgVal').textContent = s.avg.toFixed(1)+'%';
  $('rangeVal').textContent = s.min.toFixed(1)+'–'+s.max.toFixed(1)+'%';

  $('status').textContent = 'Last updated from Google Sheets';
}

init();
// auto-refresh every 15 minutes
setInterval(init, 15*60*1000);
