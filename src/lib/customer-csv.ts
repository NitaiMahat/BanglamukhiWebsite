import { InputError } from "./business-domain";
/** RFC4180-style quoted fields, including commas and newlines. No evaluation. */
export function parseCustomerCSV(text:string) {
  if(text.length>200000)throw new InputError("CSV is too large.");
  const rows:string[][]=[];let row:string[]=[],field="",quoted=false;
  const input=text.replace(/^\uFEFF/,"").replace(/\r\n/g,"\n");
  for(let i=0;i<input.length;i++) {
    const c=input[i];
    if(c==='"') {if(quoted&&input[i+1]==='"'){field+='"';i++;}else if(quoted||field.length===0)quoted=!quoted;else throw new InputError("Invalid CSV quoting.");}
    else if(c===","&&!quoted){row.push(field);field="";}
    else if(c==="\n"&&!quoted){row.push(field);if(row.some(v=>v.trim()))rows.push(row);row=[];field="";}
    else field+=c;
  }
  if(quoted)throw new InputError("Unclosed CSV quote.");
  row.push(field);if(row.some(v=>v.trim()))rows.push(row);
  const headings=rows.shift()?.map(v=>v.trim().toLowerCase())||[];
  if(!headings.includes("name")||!headings.includes("phone"))throw new InputError("CSV needs name and phone columns. Optional: customer_type, location, notes.");
  if(rows.length>200)throw new InputError("Import up to 200 customers at a time.");
  return rows.map((r,index)=>{if(r.length!==headings.length)throw new InputError(`Check CSV row ${index+2}.`);return Object.fromEntries(headings.map((h,i)=>[h,r[i].trim()]));});
}
