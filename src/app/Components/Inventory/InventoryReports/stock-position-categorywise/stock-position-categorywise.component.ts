import { DatePipe } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { error } from 'jquery';
import { AppComponent } from 'src/app/app.component';
import { GlobalDataModule } from 'src/app/Shared/global-data/global-data.module';
import { NotificationService } from 'src/app/Shared/service/notification.service';
import { environment } from 'src/environments/environment.development';

@Component({
  selector: 'app-stock-position-categorywise',
  templateUrl: './stock-position-categorywise.component.html',
  styleUrls: ['./stock-position-categorywise.component.scss']
})
export class StockPositionCategorywiseComponent {



  companyProfile: any = [];
  crudList: any = { c: true, r: true, u: true, d: true };
  constructor(
    private http: HttpClient,
    private msg: NotificationService,
    private app: AppComponent,
    public global: GlobalDataModule,
    private route: Router,
    private datePipe: DatePipe
  ) {

    this.global.getCompany().subscribe((data) => {
      this.companyProfile = data;
    });

    this.global.getMenuList().subscribe((data) => {
      this.crudList = data.find((e: any) => e.menuLink == this.route.url.split("/").pop());
    })
  }
  ngOnInit(): void {
    this.global.setHeaderTitle('Stock Positioning Categorywise');

  }


  rptType: any = 'Category';

  rptTypeList: any = [{ id: 1, type: 'Category' }, { id: 2, type: 'SubCategory' }, { id: 3, type: 'Brand' }]

  DataList: any = [];
  tmpRptType: any = [];

  getTotal(type: any): number {
    const fieldMap: any = {
      c: 'totalCostPrice',
      ac: 'totalAvgCostPrice',
      s: 'totalSalePrice'
    };

    const field = fieldMap[type];

    if (!field) return 0;

    return this.DataList.reduce(
      (sum, e) => sum + (Number(e[field]) || 0),
      0
    );
  }

  getReport() {
    this.tmpRptType = this.rptType;
    var url = `${environment.mainApi + this.global.inventoryLink}GetStockValuationSummary_26?reqType=${this.rptType}`;

    this.http.get(url).subscribe(
      {
        next: (Response: any) => {
          console.log(Response);
          this.DataList = Response;
        },
        error: (error: any) => {
          console.log(error);
          this.msg.WarnNotify(error.error.msg);
        }
      }
    )

  }




  print() {
    this.global.printData('#PrintDiv')
  }


  export() {

    if(this.DataList.length == 0) return;
  
    var tableID = 'productSummaryTable';

    this.global.ExportHTMLTabletoExcel(tableID, `Stock Positioning ${this.tmpRptType}`);
  }


}
