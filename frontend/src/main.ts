import { Component, signal, OnInit } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';
import { DecimalPipe } from '@angular/common';

@Component({
 selector:'app-root',
 standalone:true,
 imports:[FormsModule,DecimalPipe],
 template:`
 <header>
   <div class="brand">Insight<span>IQ</span></div>
   <div class="tag">BUSINESS INTELLIGENCE PLATFORM</div>
 </header>

 <main>
   <section class="hero">
     <div>
       <div class="eyebrow">ANALYTICS & DECISION SUPPORT</div>
       <h1>Business Performance Dashboard</h1>
       <p>Transform business data into actionable insights.</p>
     </div>
     <label class="upload">
       Upload CSV
       <input type="file" accept=".csv" (change)="upload($event)" [disabled]="busy()">
     </label>
   </section>

   <div class="toolbar">
     <div>
       <label>Category</label>
       <select [(ngModel)]="category" (change)="load()">
         <option value="">All categories</option>
         @for(c of data()?.categories || [];track c){
           <option [value]="c">{{c}}</option>
         }
       </select>
     </div>
     <div>
       <label>Region</label>
       <select [(ngModel)]="region" (change)="load()">
         <option value="">All regions</option>
         @for(r of data()?.regions || [];track r){
           <option [value]="r">{{r}}</option>
         }
       </select>
     </div>
     <button (click)="sample()">Download Sample CSV</button>
     <button class="danger" (click)="clear()" [disabled]="busy()">Clear Data</button>
   </div>

   @if(message()){<div class="notice">{{message()}}</div>}
   @if(error()){<div class="error">{{error()}}</div>}
   @if(busy()){<p>Processing dataset...</p>}

   @if(data();as d){
     <section class="kpis">
       <article><label>Total Revenue</label><h2>INR {{d.revenue | number:'1.0-2'}}</h2><small>Sales performance</small></article>
       <article><label>Total Profit</label><h2>INR {{d.profit | number:'1.0-2'}}</h2><small>Revenue minus cost</small></article>
       <article><label>Units Sold</label><h2>{{d.units | number}}</h2><small>{{d.transactions}} sales records</small></article>
       <article><label>Profit Margin</label><h2>{{d.margin | number:'1.1-1'}}%</h2><small>Profit / Revenue</small></article>
     </section>

     <section class="charts">
       <article class="panel">
         <h3>Monthly Revenue Trend</h3>
         <p class="muted">Revenue by month</p>
         <div class="trend">
           @for(item of entries(d.monthly);track item[0]){
             <div class="column">
               <small>{{item[1] | number:'1.0-0'}}</small>
               <div class="vertical" [style.height.px]="height(item[1],d.monthly)" [title]="item[0]+': INR '+item[1]"></div>
               <small>{{item[0]}}</small>
             </div>
           }
         </div>
       </article>

       <article class="panel">
         <h3>Revenue by Category</h3>
         <p class="muted">Compare business segments</p>
         @for(item of entries(d.categoryRevenue);track item[0]){
           <div class="barlabel"><span>{{item[0]}}</span><strong>{{item[1] | number}}</strong></div>
           <div class="track"><div class="bar" [style.width.%]="percent(item[1],d.categoryRevenue)"></div></div>
         }
       </article>

       <article class="panel">
         <h3>Regional Performance</h3>
         @for(item of entries(d.regionRevenue);track item[0]){
           <div class="barlabel"><span>{{item[0]}}</span><strong>{{item[1] | number}}</strong></div>
           <div class="track"><div class="bar blue" [style.width.%]="percent(item[1],d.regionRevenue)"></div></div>
         }
       </article>

       <article class="panel">
         <h3>Business Insights</h3>
         <div class="insight"><label>Highest revenue product</label><h2>{{d.topProduct}}</h2></div>
         <p>Average revenue per sales record:
           INR {{(d.transactions ? d.revenue/d.transactions : 0) | number:'1.0-2'}}</p>
         <p>{{d.profit >= 0 ? 'The selected dataset is profitable.' : 'The selected dataset is operating at a loss.'}}</p>
         <p class="muted">Insights are calculated from the selected dataset and filters.</p>
       </article>
     </section>

     <section class="panel">
       <h3>Sales Records</h3>
       <p class="muted">Showing up to 100 filtered records</p>
       <div class="tablewrap">
         <table>
           <thead><tr><th>Date</th><th>Product</th><th>Category</th><th>Region</th><th>Units</th><th>Revenue</th><th>Profit</th></tr></thead>
           <tbody>
             @for(r of d.records;track r.id){
               <tr><td>{{r.saleDate}}</td><td>{{r.product}}</td><td>{{r.category}}</td><td>{{r.region}}</td><td>{{r.quantity}}</td><td>{{r.revenue | number}}</td><td>{{r.profit | number}}</td></tr>
             }
           </tbody>
         </table>
       </div>
       @if(!d.transactions){<p class="muted">Upload a CSV dataset to begin.</p>}
     </section>
   }

   <footer>Angular - Spring Boot - PostgreSQL - Business Analytics</footer>
 </main>
 `
})
class App implements OnInit {
 data=signal<any>(null);
 busy=signal(false);
 message=signal('');
 error=signal('');
 category='';
 region='';

 async ngOnInit(){await this.load();}

 async load(){
   try{
     const params=new URLSearchParams({category:this.category,region:this.region});
     const response=await fetch('/api/dashboard?'+params);
     if(!response.ok) throw new Error();
     this.data.set(await response.json());
   }catch{this.error.set('Unable to load dashboard.');}
 }

 entries(value:any):[string,number][]{
   return Object.entries(value || {}) as [string,number][];
 }

 percent(value:number,group:any){
   return value/Math.max(1,...Object.values(group).map(Number))*100;
 }

 height(value:number,group:any){
   return this.percent(value,group)*1.6;
 }

 async upload(event:Event){
   const input=event.target as HTMLInputElement;
   const file=input.files?.[0];
   if(!file)return;

   if(!confirm('Import this CSV and replace the current dataset?')){
     input.value='';
     return;
   }

   this.busy.set(true);
   this.error.set('');
   this.message.set('');

   try{
     const form=new FormData();
     form.append('file',file);
     const response=await fetch('/api/upload',{method:'POST',body:form});
     if(!response.ok)throw new Error();
     const result=await response.json();
     this.category='';
     this.region='';
     await this.load();
     this.message.set(result.imported+' records imported successfully.');
   }catch{
     this.error.set('Invalid CSV. Use the sample format and a file under 5 MB.');
   }finally{
     this.busy.set(false);
     input.value='';
   }
 }

 async clear(){
   if(!confirm('Delete all sales records?'))return;
   try{
     const response=await fetch('/api/records',{method:'DELETE'});
     if(!response.ok)throw new Error();
     this.category='';
     this.region='';
     await this.load();
     this.message.set('Dataset cleared.');
   }catch{this.error.set('Unable to clear records.');}
 }

 sample(){
   const csv=`date,category,product,region,quantity,unit_price,unit_cost
2026-01-10,Electronics,Headphones,West,15,2000,1200
2026-01-20,Office,Desk Chair,North,8,5000,3200
2026-02-12,Electronics,Keyboard,South,20,1500,800
2026-02-22,Accessories,Backpack,West,25,1200,650
2026-03-05,Office,Desk Chair,East,12,5000,3200
2026-03-15,Electronics,Headphones,North,30,2000,1200
2026-04-10,Accessories,Backpack,South,40,1200,650
2026-04-22,Electronics,Keyboard,West,35,1500,800
2026-05-10,Office,Desk Chair,East,18,5000,3200
2026-05-18,Electronics,Headphones,South,40,2000,1200
2026-06-08,Accessories,Backpack,North,60,1200,650
2026-06-20,Electronics,Keyboard,West,50,1500,800`;
   const url=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));
   const a=document.createElement('a');
   a.href=url;
   a.download='sample_sales.csv';
   a.click();
   URL.revokeObjectURL(url);
 }
}

bootstrapApplication(App);
