import Text "mo:core/Text";
import Map "mo:core/Map";
import List "mo:core/List";
import Array "mo:core/Array";

actor {
  type ShopInfo = {
    name : Text;
    address : Text;
    phone : Text;
    hours : Text;
  };

  type MenuItem = {
    name : Text;
    description : Text;
    price : Nat;
    imageUrl : Text;
  };

  type MenuCategory = {
    name : Text;
    items : [MenuItem];
  };

  let menuCategoriesList = List.empty<MenuCategory>();
  let popularItemsList = List.empty<MenuItem>();

  let shopInfo : ShopInfo = {
    name = "Layers Bakeshop";
    address = "Rawalpindi, Pakistan";
    phone = "+92 123 4567890";
    hours = "Mon-Sun: 8am - 10pm";
  };

  public query ({ caller }) func getShopInfo() : async ShopInfo {
    shopInfo;
  };

  public query ({ caller }) func getMenuCategories() : async [MenuCategory] {
    menuCategoriesList.toArray();
  };

  public query ({ caller }) func getPopularItems() : async [MenuItem] {
    popularItemsList.toArray();
  };

  public shared ({ caller }) func initializeData() : async () {
    let menuCategoryData = [
      {
        name = "Cakes";
        items = [
          {
            name = "Chocolate Cake";
            description = "Delicious chocolate cake";
            price = 1500;
            imageUrl = "/images/cakes/chocolate_cake.png";
          },
          {
            name = "Vanilla Cake";
            description = "Classic vanilla cake";
            price = 1400;
            imageUrl = "/images/cakes/vanilla_cake.png";
          },
        ];
      },
      {
        name = "Pastries";
        items = [
          {
            name = "Croissant";
            description = "Buttery croissant";
            price = 200;
            imageUrl = "/images/pastries/croissant.png";
          },
        ];
      },
    ];

    let popularItemsData = [
      {
        name = "Chocolate Cake";
        description = "Delicious chocolate cake";
        price = 1500;
        imageUrl = "/images/cakes/chocolate_cake.png";
      },
      {
        name = "Croissant";
        description = "Buttery croissant";
        price = 200;
        imageUrl = "/images/pastries/croissant.png";
      },
    ];

    menuCategoriesList.clear();
    menuCategoriesList.addAll(menuCategoryData.values());
    popularItemsList.clear();
    popularItemsList.addAll(popularItemsData.values());
  };
};
