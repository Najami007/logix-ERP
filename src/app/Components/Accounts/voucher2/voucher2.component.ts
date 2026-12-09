import { Component, OnInit, ViewChild } from '@angular/core';
import { NotificationService } from 'src/app/Shared/service/notification.service';
import { GlobalDataModule } from 'src/app/Shared/global-data/global-data.module';
import { HttpClient } from '@angular/common/http';
import { environment } from 'src/environments/environment.development';
import Swal from 'sweetalert2';
import { AppComponent } from 'src/app/app.component';
import { MatDialog } from '@angular/material/dialog';

import { Router } from '@angular/router';
import { VoucherDetailsComponent } from '../CommonComponent/voucher-details/voucher-details.component';
import { VoucherPrintComponent } from '../CommonComponent/voucher-print/voucher-print.component';
import { retry } from 'rxjs';

@Component({
  selector: 'app-voucher2',
  templateUrl: './voucher2.component.html',
  styleUrls: ['./voucher2.component.scss']
})
export class Voucher2Component implements OnInit {

  curSelectedTabIndex = 0;

  disableDate = this.globalData.DisableDateAcc;

  @ViewChild(VoucherPrintComponent) printVoucher: any;

  loadingBar = 'start';
  curDate = new Date();
  startDate: Date = new Date(this.curDate.getFullYear(), this.curDate.getMonth(), 1);
  endDate: Date = new Date(this.curDate.getFullYear(), this.curDate.getMonth() + 1, 0);

  page: number = 1;
  count: number = 0;

  tableSize: number = 0;
  tableSizes: any = [];

  onTableDataChange(event: any) {

    this.page = event;
    this.getSavedVoucher();
  }

  onTableSizeChange(event: any): void {
    this.tableSize = event.target.value;
    this.page = 1;
    this.getSavedVoucher();
  }


  RoleID: any;
  crudList: any = { c: true, r: true, u: true, d: true };
  companyProfile: any;

  constructor(private msg: NotificationService,
    private globalData: GlobalDataModule,
    private http: HttpClient,
    private app: AppComponent,
    private dialogue: MatDialog,
    private route: Router
  ) {


    //this.http.get(environment.mainApi+'cmp/getcompanyprofile').subscribe((Response:any)=>{this.companyProfile = Response;})

    this.globalData.getCompany().subscribe((data) => {
      this.companyProfile = data;
    });

    this.globalData.getMenuList().subscribe((data) => {
      this.crudList = data.find((e: any) => e.menuLink == this.route.url.split("/").pop());
    })


  }

  ngOnInit(): void {

    this.globalData.setHeaderTitle('Voucher');
    this.getSavedVoucher();
    this.getProject();
    this.getCoa();
    this.getSupplier();

    // this.logo = this.globalData.Logo;
    // this.logo1 = this.globalData.Logo1;
    // this.CompanyName = this.globalData.CompanyName;
    // this.CompanyName2 = this.globalData.CompanyName2;
    // this.companyAddress = this.globalData.Address;
    // this.companyPhone = this.globalData.Phone;
    // this.companyMobileno = this.globalData.mobileNo;
    // this.companyEmail = this.globalData.Email;

    this.tableSize = this.globalData.paginationDefaultTalbeSize;
    this.tableSizes = this.globalData.paginationTableSizes;

    //  this.RoleID = this.globalData.getRoleId();

  }





  voucherTypes: any = [
    { type: 'CASH PAYMENT (CP)', value: 'CPV' },
    { type: 'CASH RECEIPT (CR)', value: 'CRV' },
    { type: 'BANK PAYMENT (BP)', value: 'BPV' },
    { type: 'BANK RECEIPT (BR)', value: 'BRV' },
    { type: 'Journal Voucher (JV)', value: 'JV' }
  ]


  btnType = 'Save';

  logo: any;
  logo1: any;
  CompanyName: any;
  CompanyName2: any;
  companyAddress: any;
  companyPhone: any;
  companyMobileno: any;
  companyEmail: any;



  /////////////////declared Variables//////////////////////
  cash = 'Cash';
  coaSearch = '';
  txtSearch: string = '';
  invoiceNo: any = '';
  vType: any = '';
  transactionType: any = 'Cash';
  invoiceDate: Date = new Date();
  refrenceCOA: any = 0;
  projectID: any = 0;
  partyID: any = 0;
  COATitleID: any;
  DebitAmount: any = 0;
  CreditAmount: any = 0;
  detailNarration: any;
  VoucherData: any = [];
  bankReceiptNo: any = '';
  invoiceDetails: any = [];
  VoucherDocument: any = '';


  debittotal: number = 0;
  creditTotal: number = 0;
  COA: any = [];
  narration = '';

  //////////////// print Variables/////////////////////

  lblInvoiceNo: any;
  lblInvoiceDate: any;
  lblRemarks: any;
  lblVoucherType: any;
  lblProjectName: any;
  lblVoucherTable: any;
  lblDebitTotal: any;
  lblCreditTotal: any;
  lblVoucherPrintDate = new Date();





  //////////////////////////////////////////////

  SavedVoucherData: any = [];
  partyList: any;
  CoaList: any;
  refCoaList: any;
  projectList: any = [];


  getSupplier() {
    this.globalData.getPartyList().subscribe(
      (Response) => {
        this.partyList = Response; //.filter((e: any) => e.partyType == 'Employee' || e.partyType == 'Contractor'|| e.partyType == 'Transporter');
      }
    )
  }

  onPartySelected() {
    if (!this.partyID || this.partyID === 0) return;

    const selectedIndex = this.partyList.findIndex(
      (item: any) => item.partyID === this.partyID
    );

    if (selectedIndex > 0) {
      const selectedParty = this.partyList.splice(selectedIndex, 1)[0];

      this.partyList.unshift(selectedParty);
    }
  }


  getProject() {
    this.http.get(environment.mainApi + 'cmp/getproject').subscribe(
      (Response: any) => {
        this.projectList = Response;

      }
    )
  }


  //////////////////////////////////////////////////////////////////////////////////////////////
  ////////////////will change the debit and credit field value if ///////////////////////////
  ////////////////////// value is in minue ///////////////////////////////////
  ////////////////////////////////////////////////////////////////////////////////////////

  changeValue(val: any) {
    this.globalData.avoidMinus(val);
  }


  //////////////////////////

  getTotal() {
    this.debittotal = 0;
    this.creditTotal = 0;
    // this.VoucherData.forEach((a:any) => this.debittotal +=parseFloat(a.vDebit) );
    // this.VoucherData.forEach((a:any) => this.creditTotal +=parseFloat( a.vCredit)  );
    for (var i = 0; i < this.VoucherData.length; i++) {
      this.debittotal += parseFloat(this.VoucherData[i].Debit);
      this.creditTotal += parseFloat(this.VoucherData[i].Credit);
    }
  }

  // //////////save fuction to hold data in Voucher Data array/////////////

  save() {

    var titleRow = this.CoaList.find((obj: any) => obj.coaID === this.COATitleID);
    // finding the value of coatitle in voucherdata array here
    const findValue = this.VoucherData.find((obj: any) => obj.COAID === this.COATitleID);

    if (this.vType == '' || this.vType == undefined) {
      this.msg.WarnNotify('Select Voucher Type First');
    } else if (this.COATitleID == '' || this.COATitleID == undefined) {
      this.msg.WarnNotify('Select COA Head')
    } else if (this.detailNarration == '' || this.detailNarration == undefined) {
      this.msg.WarnNotify('Enter the Head Narration')
    }
    // else if(findValue != undefined){
    //   if(findValue.COAID == this.COATitleID){
    //     this.msg.WarnNotify('Title Already Exists!');
    //   } 
    // }
    else if (this.DebitAmount > 0 && this.CreditAmount > 0) {

      this.msg.WarnNotify('One Side must be Zero')

    } else if (this.DebitAmount == 0 && this.CreditAmount == 0) {
      this.msg.WarnNotify('One Side Must Be Entered')
    }
    else {
      this.VoucherData.push({ COAID: this.COATitleID, title: titleRow.coaTitle, Debit: this.DebitAmount, Credit: this.CreditAmount, DetailNarration: this.detailNarration });
      this.getTotal();
      $('#cTitle').trigger('focus');
      this.COATitleID = '';
      titleRow = '';
      this.DebitAmount = 0;
      this.CreditAmount = 0;
      this.detailNarration = '';
    }

  }



  /////////////////////// to Delete the row from voucher Data /////////////////////

  deleteRow(item: any) {
    var index = this.VoucherData.indexOf(item);
    this.VoucherData.splice(index, 1);
    this.getTotal();
    // this.getTotal();
  }


  /////////////////////////////////////////////////////////////////////

  getSavedVoucher() {

    var fromDate = this.globalData.dateFormater(this.startDate, '-');
    var toDate = this.globalData.dateFormater(this.endDate, '-');

    this.http.get(environment.mainApi + this.globalData.accountLink + 'GetSavedVoucherDetail?startDate=' + fromDate + '&endDate=' + toDate).subscribe(
      (Response: any) => {
        this.SavedVoucherData = Response;
        this.loadingBar = 'stop';
      },
      (error: any) => {
        console.log(error)
        this.msg.WarnNotify('Error Occured While Retreiving Data');
        this.loadingBar = 'stop';

      }
    )
  }




  ///////////////////////////////////////////////////////////

  // getParty() {
  //   this.http.get(environment.mainApi + this.globalData.accountLink + 'GetVoucherParty').subscribe(
  //     (Response) => {
  //       this.partyList = Response;
  //     },
  //     (Error) => {
  //       console.log(Error);
  //     }
  //   )
  // }


  ////////////////////////////////////////////////////////////

  onCoaChange() {
    if (!this.COATitleID || !this.CoaList?.length) return;

    const index = this.CoaList.findIndex(
      (e: any) => e.coaID == this.COATitleID
    );

    if (index > 0) {
      const selectedCoa = this.CoaList.splice(index, 1)[0];
      this.CoaList.unshift(selectedCoa);
    }
  }


  getCoa() {
    this.http.get(environment.mainApi + this.globalData.accountLink + 'GetVoucherCOA').subscribe(
      (Response: any) => {

        this.CoaList = [];
        if (Response.length > 0) {
          this.CoaList = Response;
        }
      }
    )
  }

  ////////////////////////////////////////////

  getRefCoa() {
    this.http.get(environment.mainApi + this.globalData.accountLink + 'GetVoucherCBCOA?type=' + this.vType).subscribe(
      (Response) => {
        this.refCoaList = Response;
        this.refrenceCOA = 0;
      },
      (Error) => {
        console.log(Error);
      }
    )
  }

  ///////////////////////////////////////////////////////////

  insertVoucher() {


    if (this.vType == '' || this.vType == undefined) {
      this.msg.WarnNotify('Select Voucher Type')
    } else if (this.projectID == '' || this.projectID == undefined) {
      this.msg.WarnNotify('Select Project')
    } else if (this.refrenceCOA == 0 && (this.vType == 'CPV' || this.vType == 'CRV' || this.vType == 'BPV' || this.vType == 'BRV')) {
      this.msg.WarnNotify('Select Refrence Chart of Account')
    } else if (this.VoucherData == '') {
      this.msg.WarnNotify('Data Table is Empty');
    } else if (this.vType == 'JV' && this.creditTotal != this.debittotal) {
      this.msg.WarnNotify('Debit And Credit Total Side Must Be Equal')
    }
    else {



      var PostData = {
        InvoiceNo: this.invoiceNo,
        InvoiceDate: this.globalData.dateFormater(this.invoiceDate, '-'),
        RefCOAID: this.refrenceCOA,
        Type: this.vType,
        InvoiceRemarks: this.narration || '-',
        ProjectID: this.projectID,
        BankReceiptNo: this.bankReceiptNo,
        VoucherDocument: this.VoucherDocument || '-',
        InvoiceDetail: JSON.stringify(this.VoucherData),
        UserID: this.globalData.getUserID(),
        PartyID: this.partyID,
        PinCode: ''
      };

      if (this.btnType == 'Update') {
        this.globalData.openPinCode().subscribe(pin => {
          if (pin != '') {
            PostData.PinCode = pin;
            this.insert(PostData, 'update')
          }
        })
      }
      if (this.btnType == 'Save') {
        this.insert(PostData, 'insert')
      }

    }

  }

  insert(postData: any, type: any) {


    this.app.startLoaderDark();  ///////////// will start the loader


    var url = type == 'insert' ? 'InsertVoucher' : 'UpdateVoucher';
    this.http.post(environment.mainApi + this.globalData.accountLink + url, postData).subscribe(
      (Response: any) => {
        if (Response.msg == 'Data Saved Successfully' || Response.msg == 'Data updated successfully' || Response.msg == 'Data updated successfully.') {
          this.msg.SuccessNotify(Response.msg);
          this.reset();
          this.getSavedVoucher();


          /////////////////////////will print The invoice after SAve///////////////
          setTimeout(() => {
            this.printAfterSave(Response.invNo);
          }, 1000);
          this.app.stopLoaderDark();

        } else {
          this.msg.WarnNotify(Response.msg);
          this.app.stopLoaderDark();
        }

      },
      (Error) => {
        this.app.stopLoaderDark();
        this.msg.WarnNotify('Error Occured');
      }
    )

  }



  //////////////////////////////////////////////////////////


  insertDocument(row: any) {
    this.globalData.openBootstrapModal('#voucherDocument', true);
    this.invoiceNo = row.invoiceNo;

  }

  insertVoucherDocument() {

    if (this.VoucherDocument == '' || this.VoucherDocument == null || this.VoucherDocument == undefined) {
      this.msg.WarnNotify('No Document Selected');
      return;
    }
    this.globalData.closeBootstrapModal('#voucherDocument', true);
    this.globalData.openPinCode().subscribe(pin => {
      if (pin != '') {
        this.http.post(environment.mainApi + this.globalData.accountLink + 'AddVoucherDocument', {

          InvoiceNo: this.invoiceNo,
          VoucherDocument: this.VoucherDocument,
          PinCode: pin,
          UserID: this.globalData.getUserID(),

        }).subscribe(
          (Response: any) => {
            if (Response.msg == 'Data Updated Successfully') {
              this.msg.SuccessNotify(Response.msg);
              this.getSavedVoucher();
              this.reset();

            } else {
              this.msg.WarnNotify(Response.msg);
              this.globalData.openBootstrapModal('#voucherDocument', true);
            }
          }
        )
      }
    })
  }


  onDocSelected(event: any) {


    if (this.globalData.getExtension(event.target.value) == 'pdf') {
      let targetEvent = event.target;

      let file: File = targetEvent.files[0];

      let fileReader: FileReader = new FileReader();


      fileReader.onload = (e) => {
        this.VoucherDocument = fileReader.result;
      }

      fileReader.readAsDataURL(file);

    } else {
      this.msg.WarnNotify('File Must Be pdf Only');
      event.target.value = '';
      this.VoucherDocument = '';
    }
  }


  downloadVoucherDocument(row: any) {
    var vdoc = row.voucherDocument;
    var newImage = vdoc.replace('data:application/pdf;base64,', '');

    const byteArray = new Uint8Array(atob(newImage).split('').map(char => char.charCodeAt(0)));

    const file = new Blob([byteArray], { type: 'application/pdf' });

    const fileURl = URL.createObjectURL(file);

    let fileName = row.invoiceNo;
    let link = document.createElement('a');
    link.download = fileName;
    link.target = '_blank';
    link.href = fileURl;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);



  }



  EditVoucher(item: any) {
    this.btnType = "Update";
    this.invoiceNo = item.invoiceNo;
    this.vType = item.type;

    this.getRefCoa();

    this.invoiceDate = new Date(item.invoiceDate);
    this.refrenceCOA = item.refCOAID;
    this.narration = item.invoiceRemarks;
    this.projectID = item.projectID,
      this.bankReceiptNo = item.bankReceiptNo;
    this.partyID = item.partyID;
    this.getVoucherDetail(item.invoiceNo).subscribe({
      next: (Response: any) => {
        if (Response && Response.length > 0) {

          this.VoucherData = [];

          Response.forEach((e: any) => {

            switch (item.type) {

              case 'CPV':
              case 'BPV':

                if (Number(e.debit) > 0) {
                  // Insert Debit Row
                  this.VoucherData.push({
                    COAID: e.coaid,
                    title: e.coaTitle,
                    Debit: e.debit,
                    Credit: e.credit,
                    DetailNarration: e.detailNarration
                  });
                }

                // Store Credit Row COAID in refCoaID
                if (Number(e.credit) > 0) {
                  this.refrenceCOA = e.coaid;
                }

                break;

              case 'CRV':
              case 'BRV':

                if (Number(e.credit) > 0) {
                  // Insert Credit Row
                  this.VoucherData.push({
                    COAID: e.coaid,
                    title: e.coaTitle,
                    Debit: e.debit,
                    Credit: e.credit,
                    DetailNarration: e.detailNarration
                  });
                }

                // Store Debit Row COAID in refCoaID
                if (Number(e.debit) > 0) {
                  this.refrenceCOA = e.coaid;
                }

                break;

              case 'JV':

                // Insert all rows
                this.VoucherData.push({
                  COAID: e.coaid,
                  title: e.coaTitle,
                  Debit: e.debit,
                  Credit: e.credit,
                  DetailNarration: e.detailNarration
                });

                break;

            }

          });
          this.changeTab(0);
          this.getTotal();
        }
      },
      error: (error: any) => {
        console.log(error);
        this.msg.WarnNotify("Error Occured While Getting Detail");
      }

    });
  }

  changeTab(tabNum: any) {
    this.curSelectedTabIndex = tabNum;

  }

  getVoucherDetail(invoiceNo: any) {
    var url = `${environment.mainApi + this.globalData.accountLink}GetSpecificVocherDetail?InvoiceNo=${invoiceNo}`;


    return this.http.get(url).pipe(retry(3));

  }

  //////////////////////////////////////////////

  DeleteVoucher(row: any) {


    this.globalData.openPinCode().subscribe(pin => {
      if (pin != '') {

        //////on confirm button pressed the api will run
        this.http.post(environment.mainApi + this.globalData.accountLink + 'DeleteVoucher', {
          InvoiceNo: row.invoiceNo,
          PinCode: pin,
          UserID: this.globalData.getUserID(),
        }).subscribe(
          (Response: any) => {
            if (Response.msg == 'Data Deleted Successfully') {
              this.msg.SuccessNotify(Response.msg);
              this.getSavedVoucher();
            } else {
              this.msg.WarnNotify(Response.msg);
            }
          }
        )



      }
    })


  }


  ////////////////////////////////////////////////

  approveBill(row: any) {

    this.globalData.openPinCode().subscribe(pin => {
      if (pin != '') {
        Swal.fire({
          title: 'Alert!',
          text: 'Confirm To Approve Invoice',
          position: 'center',
          icon: 'success',
          showCancelButton: true,
          confirmButtonColor: '#3085d6',
          cancelButtonColor: '#d33',
          confirmButtonText: 'Confirm',
        }).then((result) => {
          if (result.isConfirmed) {

            //////on confirm button pressed the api will run
            this.http.post(environment.mainApi + this.globalData.accountLink + 'ApproveVoucher', {
              InvoiceNo: row.invoiceNo,
              PinCode: pin,
              UserID: this.globalData.getUserID(),
            }).subscribe(
              (Response: any) => {
                if (Response.msg == 'Voucher Approved Successfully') {
                  this.msg.SuccessNotify(Response.msg);
                  this.getSavedVoucher();
                } else {
                  this.msg.WarnNotify(Response.msg);
                }

              }
            )
          }
        });
      }
    })



  }



  ///////////////////////////////////////////////////

  printBill(row: any) {
    this.printVoucher.printBill(row);
    // this.lblInvoiceNo = row.invoiceNo;
    // this.lblInvoiceDate = row.invoiceDate;
    // this.lblRemarks = row.invoiceRemarks;
    // this.lblVoucherType = row.type;
    // this.lblProjectName = row.projectTitle;
    // this.getInvoiceDetail(row.invoiceNo);



    // setTimeout(() => {
    //   if (this.invoiceDetails != '') {
    //     this.globalData.printData('#InvociePrint');
    //   } else {
    //     this.msg.WarnNotify('Error Occured While Printing');
    //   }
    // }, 1000);





  }

  /////////////////////////////////////////////////////////////


  printAfterSave(invoiceNo: any) {

    this.getSavedVoucher();

    var curRow = this.SavedVoucherData.find((obj: any) => obj.invoiceNo === invoiceNo);
    this.lblInvoiceNo = curRow.invoiceNo;
    this.lblInvoiceDate = curRow.invoiceDate;
    this.lblRemarks = curRow.invoiceRemarks;
    this.lblVoucherType = curRow.type;
    this.lblProjectName = curRow.projectTitle;

    this.getInvoiceDetail(invoiceNo, true);



  }


  /////////////////////////////////////////////

  getInvoiceDetail(invoiceNo: any, printFlag?: any) {

    this.lblDebitTotal = 0;
    this.lblCreditTotal = 0;
    this.invoiceDetails = [];


    this.http.get(environment.mainApi + this.globalData.accountLink + 'GetSpecificVocherDetail?InvoiceNo=' + invoiceNo).subscribe(
      (Response: any) => {
        this.invoiceDetails = Response;
        if (Response != '') {

          Response.forEach((e: any) => {
            this.lblDebitTotal += e.debit;
            this.lblCreditTotal += e.credit;
          });

          if (printFlag) {

            setTimeout(() => {
              this.globalData.printData('#afterSavePrint');
            }, 200);
          }
        }
      },
      (error: any) => {
        console.log(error);
        this.msg.WarnNotify('Error Occured While Printing');
      }
    )
  }



  VoucherDetails(row: any) {
    this.dialogue.open(VoucherDetailsComponent, {
      width: "40%",
      data: row,
    }).afterClosed().subscribe(val => {

    })
  }


  ////////////////////////////////////////////////////////
  reset() {
    this.invoiceNo = '';
    this.btnType = 'Save';
    this.vType = '';
    this.invoiceDate = new Date();
    this.refrenceCOA = 0;
    this.refCoaList = [];
    this.bankReceiptNo = '';
    this.COATitleID = '';
    this.DebitAmount = 0;
    this.CreditAmount = 0;
    this.VoucherData = [];
    this.debittotal = 0;
    this.creditTotal = 0;
    this.narration = '';
    this.invoiceNo = '';
    this.VoucherDocument = '';
    this.partyID = 0;
    $('#vDoc').val('');
  }





}
