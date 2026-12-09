import { HttpClient } from '@angular/common/http';
import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { GlobalDataModule } from 'src/app/Shared/global-data/global-data.module';
import { NotificationService } from 'src/app/Shared/service/notification.service';
import { environment } from 'src/environments/environment.development';
import $ from 'jquery';



interface RecipeEditGroup {
  editNo: number;
  editedOn: string;
  userName: string;
  userId: number;
  removedItems: number;
  items: any[];
}




@Component({
  selector: 'app-recipe-editlog',
  templateUrl: './recipe-editlog.component.html',
  styleUrls: ['./recipe-editlog.component.scss']
})
export class RecipeEditlogComponent {


  constructor(
    public global: GlobalDataModule,
    public http: HttpClient,
    public msg:NotificationService,
    private dialogRef: MatDialogRef<RecipeEditlogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
  ) {



    if (this.data) {
      this.recipeTitle = data.recipeTitle;
      this.getRecipeLogReport(this.data.recipeID, 0);
      // if (this.data.recipeRefID > 0) {
      //   this.getRecipeLogReport(0, this.data.recipeRefID);
      // }

    }


  }


  recipeTitle: any = '';



  DataList: any[] = [];
  OtherDataList: any[] = [];

  DataGroups: RecipeEditGroup[] = [];
  OtherDataGroups: RecipeEditGroup[] = [];

  totalEdits: number = 0;
  otherTotalEdits: number = 0;

  searchText: string = '';

  filteredData: any[] = [];



  ngOnInit() {


  }



  getDifference(item: any): number {

    const oldQty = Number(item.oldQuantity) || 0;
    const newQty = Number(item.newQuantity) || 0;

    return newQty - oldQty;
  }

  getDifferenceLabel(item: any): string {

    if (item.changeType === 'Added') return 'Added';
    if (item.changeType === 'Removed') return 'Removed';

    const difference = this.getDifference(item);

    if (difference > 0) return 'Increased';
    if (difference < 0) return 'Decreased';

    return 'No Change';
  }

  getDifferenceClass(item: any): string {

    const difference = this.getDifference(item);

    if (difference > 0) return 'increase';
    if (difference < 0) return 'decrease';

    return 'unchanged';
  }

  getRecipeLogReport(RecipeID: any, recipeRefID: any) {
    $('.loaderDark').show();
    const tmpRecipeID = recipeRefID > 0 ? recipeRefID : RecipeID;

    const url = `${environment.mainApi + this.global.restaurentLink}GetRecipeEditHistory?reqRecipeID=${tmpRecipeID}`;

    this.http.get(url).subscribe({

      next: (Response: any) => {

        console.log(Response);
        if(Response == null){
          this.msg.WarnNotify('NUll Returned');
          return;
        }
        

        // Dine In
        this.DataList = Response.changes || [];

        this.DataGroups = this.groupRecipeChanges(
          Response.changes,
          Response.edits
        );

        this.totalEdits = Response.totalEdits || 0;


        // Other Recipes
        this.OtherDataList = Response.refChanges || [];

        this.OtherDataGroups = this.groupRecipeChanges(
          Response.refChanges,
          Response.refEdits
        );

        this.otherTotalEdits = Response.refTotalEdits || 0;


        $('.loaderDark').fadeOut(500);
      },

      error: (error: any) => {
        $('.loaderDark').fadeOut(500);
        this.msg.WarnNotify(`Status Code:${error.status} ${error.error.msg}`);
        console.log(error);
      }

    });

  }


  groupRecipeChanges(
    changes: any[],
    edits: any[]
  ): RecipeEditGroup[] {

    const groups: RecipeEditGroup[] = [];

    // Create groups from edit history
    (edits || []).forEach((edit: any, index: number) => {

      groups.push({
        editNo: index + 1,
        editedOn: edit.editedOn,
        userName: edit.userName,
        userId: edit.userId,
        removedItems: edit.removedItems || 0,
        items: []
      });

    });

    // Assign product changes to their respective edit groups
    (changes || []).forEach((item: any) => {

      const group = groups.find(
        (g: any) => g.editNo === Number(item.editNo)
      );

      if (group) {
        group.items.push(item);
      }

    });

    return groups;
  }

  printRecipeLog() {

    const printContent = document.querySelector(
      '.print-log'
    )?.innerHTML;

    if (!printContent) return;

    const printWindow = window.open('', '_blank', 'width=1200,height=800');

    if (!printWindow) {
      alert('Please allow popups to print the report.');
      return;
    }

    printWindow.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Recipe Edit History - ${this.recipeTitle}</title>

      <style>
        body {
          font-family: Arial, sans-serif;
          padding: 20px;
          color: #222;
        }

        h2 {
          font-size: 22px;
          margin-bottom: 5px;
        }

        h3 {
          font-size: 16px;
        }

        p {
          color: #777;
          font-size: 12px;
        }

        .log-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
        }

        .header-actions {
          display: flex;
          gap: 15px;
          align-items: center;
        }

        .total-records {
          border: 1px solid #ddd;
          padding: 8px;
        }

        .total-records span {
          display: block;
          font-size: 11px;
        }

        .total-records strong {
          font-size: 14px;
        }

        .history-section-title {
          display: flex;
          justify-content: space-between;
          padding: 10px;
          background: #f2f2f2;
          border: 1px solid #ddd;
          margin-bottom: 10px;
        }
          .recipe-section-title {
          display: flex;
          justify-content: space-between;
          padding: 10px;
          background: #f2f2f2;
          border: 1px solid #ddd;
          margin-bottom: 10px;
        }

        .edit-group {
          border: 1px solid #ccc;
          border-radius: 5px;
          margin-bottom: 15px;
          page-break-inside: avoid;
          break-inside: avoid;
        }

        .edit-group-header {
          display: flex;
          justify-content: space-between;
          padding: 10px;
          background: #f5f5f5;
          border-bottom: 1px solid #ddd;
        }

        .edit-heading {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .edit-number {
          font-weight: bold;
          font-size: 11px;
        }

        .edit-user {
          font-size: 11px;
        }

        .recipe-log-table {
          width: 100%;
          border-collapse: collapse;
          margin-bottom: 0;
        }

        .recipe-log-table th,
        .recipe-log-table td {
          border: 1px solid #ddd;
          padding: 8px;
          font-size: 10px;
          text-align: left;
        }

        .recipe-log-table th {
          background: #eee;
        }

        .text-end {
          text-align: right !important;
        }

        .text-center {
          text-align: center !important;
        }

        .change-badge {
          font-size: 10px;
          font-weight: bold;
        }

        .increase {
          color: green;
        }

        .decrease {
          color: red;
        }

        .remarks-text {
          font-size: 10px;
        }

        .product-info strong {
          font-size: 11px;
        }

        .row {
          display: flex;
          flex-wrap: wrap;
        }

        .col-lg-6 {
          width: 50%;
        }

        .col-12 {
          width: 100%;
        }

        .g-3 {
          gap: 10px;
        }

        @page {
          size: A4 landscape;
          margin: 12mm;
        }

        @media print {
          body {
            padding: 0;
          }

          .edit-group {
            break-inside: avoid;
          }

          .recipe-log-table {
            page-break-inside: auto;
          }

          tr {
            break-inside: avoid;
          }
        }
      </style>
    </head>

    <body>

      ${printContent}

      <script>
        window.onload = function() {
          window.focus();
          window.print();
          window.onafterprint = function() {
            window.close();
          };
        };
      <\/script>

    </body>
    </html>
  `);

    printWindow.document.close();
  }

}
