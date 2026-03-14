import Map "mo:core/Map";
import Text "mo:core/Text";
import List "mo:core/List";
import Iter "mo:core/Iter";
import Principal "mo:core/Principal";
import Stripe "stripe/stripe";

module {
  type OldShopInfo = {
    name : Text;
    address : Text;
    phone : Text;
    hours : Text;
  };

  type OldMenuItem = {
    name : Text;
    description : Text;
    price : Nat;
    imageUrl : Text;
  };

  type OldMenuCategory = {
    name : Text;
    items : [OldMenuItem];
  };

  type OldActor = {
    menuCategoriesList : List.List<OldMenuCategory>;
    popularItemsList : List.List<OldMenuItem>;
    shopInfo : OldShopInfo;
  };

  type NewShopInfo = {
    name : Text;
    address : Text;
    phone : Text;
    hours : Text;
  };

  type NewMenuCategory = {
    emoji : Text;
    name : Text;
    description : Text;
  };

  type NewPopularItem = {
    name : Text;
    description : Text;
    price : Nat;
  };

  type UserProfile = {
    name : Text;
  };

  type NewActor = {
    shopInfo : ?NewShopInfo;
    menuCategories : Map.Map<Text, NewMenuCategory>;
    popularItems : Map.Map<Text, NewPopularItem>;
    userProfiles : Map.Map<Principal, UserProfile>;
    stripeConfig : ?Stripe.StripeConfiguration;
  };

  public func run(old : OldActor) : NewActor {
    let menuCategories = Map.empty<Text, NewMenuCategory>();
    let popularItems = Map.empty<Text, NewPopularItem>();
    let userProfiles = Map.empty<Principal, UserProfile>();

    let oldCategories = old.menuCategoriesList.toArray();
    let oldItems = old.popularItemsList.toArray();

    for (category in oldCategories.values()) {
      menuCategories.add(
        category.name,
        {
          emoji = "🍰";
          name = category.name;
          description = "No description available";
        },
      );
    };

    for (item in oldItems.values()) {
      popularItems.add(
        item.name,
        {
          name = item.name;
          description = item.description;
          price = item.price;
        },
      );
    };

    {
      shopInfo = ?{
        name = old.shopInfo.name;
        address = old.shopInfo.address;
        phone = old.shopInfo.phone;
        hours = old.shopInfo.hours;
      };
      menuCategories;
      popularItems;
      userProfiles;
      stripeConfig = null;
    };
  };
};
