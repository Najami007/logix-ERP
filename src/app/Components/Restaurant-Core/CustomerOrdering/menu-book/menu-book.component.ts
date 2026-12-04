import { HttpClient } from '@angular/common/http';
import { Component, EventEmitter, inject, OnInit, Output } from '@angular/core';
import { AppComponent } from 'src/app/app.component';
import { GlobalDataModule } from 'src/app/Shared/global-data/global-data.module';
import { environment } from 'src/environments/environment.development';

@Component({
  selector: 'app-menu-book',
  templateUrl: './menu-book.component.html',
  styleUrls: ['./menu-book.component.scss']
})
export class MenuBookComponent implements OnInit {

  readonly http = inject(HttpClient);
  readonly global = inject(GlobalDataModule);
  readonly app = inject(AppComponent);

  // Emits the completed order to the parent component.
  // The parent can call your actual order API.
  @Output() orderPlaced = new EventEmitter<any>();

  categoriesList: any[] = [];
  tempRecipeList: any[] = [];
  RecipeList: any[] = [];

  selectedCategory: any = 0;

  cartList: any[] = [];

  searchText = '';
  showCart = false;
  showCheckout = false;

  customerName = '';
  customerPhone = '';
  customerAddress = '';
  orderNotes = '';

  ngOnInit(): void {
    this.getCategories();
  }

  // ---------------------------------------------------
  // CATEGORY AND RECIPE METHODS
  // ---------------------------------------------------

  getCategories(): void {
    this.app.startLoaderDark();

    this.http.get(
      environment.mainApi +
      this.global.restaurentLink +
      'GetRecipeCategories'
    ).subscribe({
      next: (Response: any) => {

        this.categoriesList = [
          {
            recipeCatID: 0,
            recipeCatTitle: 'ALL',
            prodFlag: false
          },
          ...(Array.isArray(Response) ? Response : [])
        ];

        this.getRecipeList({
          recipeCatID: 0,
          prodFlag: false
        });

        this.app.stopLoaderDark();
      },
      error: (Error: any) => {
        console.error('Error loading categories:', Error);
        this.app.stopLoaderDark();
      }
    });
  }

  getRecipeList(item: any): void {

    this.selectedCategory = item.recipeCatID;

    this.app.startLoaderDark();

    this.http.get(
      environment.mainApi +
      this.global.restaurentLink +
      'GetAllRecipesCatWise?CatID=' +
      item.recipeCatID +
      '&reqFlag=' +
      (item.prodFlag ?? false)
    ).subscribe({
      next: (Response: any) => {

        this.tempRecipeList = Array.isArray(Response) ? Response : [];
        this.RecipeList = [...this.tempRecipeList];

        this.app.stopLoaderDark();
      },
      error: (Error: any) => {
        console.error('Error loading recipes:', Error);

        this.tempRecipeList = [];
        this.RecipeList = [];

        this.app.stopLoaderDark();
      }
    });
  }

  selectCategory(item: any): void {
    this.searchText = '';
    this.getRecipeList(item);
  }

  // ---------------------------------------------------
  // RECIPE DISPLAY METHODS
  // ---------------------------------------------------

  getRecipeID(item: any): any {
    return item?.recipeID;
  }

  getRecipeTitle(item: any): string {
    return item?.recipeTitle || 'Unnamed Item';
  }

  getRecipePrice(item: any): number {
    return Number(item?.recipeSalePrice || 0);
  }

  getRecipeImage(item: any): string {
    return (
      item?.recipeImage ||
      item?.image ||
      item?.imageUrl ||
      'assets/images/no-image.png'
    );
  }

  getRecipeDescription(item: any): string {
    return (
      item?.recipeDescription ||
      item?.description ||
      'Freshly prepared for you.'
    );
  }

  formatPrice(price: number): string {
    return Number(price || 0).toLocaleString('en-PK', {
      maximumFractionDigits: 2
    });
  }

  get filteredRecipes(): any[] {
    const search = this.searchText.trim().toLowerCase();

    if (!search) {
      return this.RecipeList;
    }

    return this.RecipeList.filter((item: any) => {
      const title = this.getRecipeTitle(item).toLowerCase();
      const description = this.getRecipeDescription(item).toLowerCase();

      return title.includes(search) || description.includes(search);
    });
  }

  // ---------------------------------------------------
  // CART METHODS
  // ---------------------------------------------------

  addToCart(item: any): void {

    const recipeID = this.getRecipeID(item);

    if (recipeID == null) {
      console.error('Recipe ID is missing:', item);
      return;
    }

    // Find existing item in cart.
    const existingItem = this.cartList.find(
      (x: any) => x.recipeID == recipeID
    );

    if (existingItem) {
      existingItem.quantity++;
    } else {
      this.cartList.push({
        recipeID: recipeID,
        recipeTitle: this.getRecipeTitle(item),
        salePrice: this.getRecipePrice(item),
        quantity: 1,
        recipeImage: this.getRecipeImage(item)
      });
    }
  }

  increaseQty(cartItem: any): void {
    if (!cartItem) {
      return;
    }

    cartItem.quantity++;
  }

  decreaseQty(cartItem: any): void {
    if (!cartItem) {
      return;
    }

    if (cartItem.quantity > 1) {
      cartItem.quantity--;
    } else {
      this.removeFromCart(cartItem);
    }
  }

  // Use this method from the HTML instead of writing
  // cartList.find(x => ...) inside the Angular template.
  getCartItem(item: any): any {
    const recipeID = this.getRecipeID(item);

    return this.cartList.find(
      (x: any) => x.recipeID == recipeID
    );
  }

  // Recommended template method for decreasing quantity.
  decreaseItemQty(item: any): void {
    const cartItem = this.getCartItem(item);

    if (cartItem) {
      this.decreaseQty(cartItem);
    }
  }

  increaseItemQty(item: any): void {
    const cartItem = this.getCartItem(item);

    if (cartItem) {
      this.increaseQty(cartItem);
    }
  }

  getCartQuantity(item: any): number {
    const cartItem = this.getCartItem(item);

    return cartItem ? cartItem.quantity : 0;
  }

  removeFromCart(cartItem: any): void {
    this.cartList = this.cartList.filter(
      (x: any) => x.recipeID != cartItem.recipeID
    );
  }

  clearCart(): void {
    this.cartList = [];
  }

  // ---------------------------------------------------
  // CART TOTALS
  // ---------------------------------------------------

  get cartCount(): number {
    return this.cartList.reduce(
      (total: number, item: any) => total + Number(item.quantity || 0),
      0
    );
  }

  get cartTotal(): number {
    return this.cartList.reduce(
      (total: number, item: any) =>
        total +
        (Number(item.salePrice || 0) * Number(item.quantity || 0)),
      0
    );
  }

  getItemTotal(item: any): number {
    return Number(item.salePrice || 0) * Number(item.quantity || 0);
  }

  // ---------------------------------------------------
  // CHECKOUT AND ORDER
  // ---------------------------------------------------

  openCart(): void {
    this.showCart = true;
    this.showCheckout = false;
  }

  closeCart(): void {
    this.showCart = false;
    this.showCheckout = false;
  }

  proceedToCheckout(): void {
    if (this.cartList.length === 0) {
      alert('Your cart is empty.');
      return;
    }

    this.showCheckout = true;
  }

  backToCart(): void {
    this.showCheckout = false;
  }

  placeOrder(): void {

    if (this.cartList.length === 0) {
      alert('Please add items to your cart.');
      return;
    }

    if (!this.customerName.trim()) {
      alert('Please enter your name.');
      return;
    }

    if (!this.customerPhone.trim()) {
      alert('Please enter your phone number.');
      return;
    }

    const orderPayload = {
      customerName: this.customerName,
      customerPhone: this.customerPhone,
      customerAddress: this.customerAddress,
      orderNotes: this.orderNotes,

      totalAmount: this.cartTotal,

      orderDetail: this.cartList.map((item: any) => ({
        recipeID: item.recipeID,
        recipeTitle: item.recipeTitle,
        salePrice: item.salePrice,
        quantity: item.quantity,
        totalAmount: this.getItemTotal(item)
      }))
    };

    // Send the completed order to the parent component.
    // The parent component should call your actual order API.
    this.orderPlaced.emit(orderPayload);
  }
}