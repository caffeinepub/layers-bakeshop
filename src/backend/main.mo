import Stripe "stripe/stripe";
import OutCall "http-outcalls/outcall";
import Text "mo:core/Text";
import Map "mo:core/Map";
import List "mo:core/List";
import Iter "mo:core/Iter";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import Migration "migration";
import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";

// Enabling data migration. 
(with migration = Migration.run)
actor {
  // Initialize the access control system
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  public type ShopInfo = {
    name : Text;
    address : Text;
    phone : Text;
    hours : Text;
  };

  public type MenuCategory = {
    emoji : Text;
    name : Text;
    description : Text;
  };

  public type PopularItem = {
    name : Text;
    description : Text;
    price : Nat;
  };

  public type UserProfile = {
    name : Text;
  };

  var shopInfo : ?ShopInfo = null;
  var stripeConfig : ?Stripe.StripeConfiguration = null;

  let menuCategories = Map.empty<Text, MenuCategory>();
  let popularItems = Map.empty<Text, PopularItem>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  // User profile management functions
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Admin-only: Initialize shop data
  public shared ({ caller }) func initializeData() : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can initialize data");
    };

    shopInfo := ?{
      name = "Layers Bakeshop";
      address = "Rawalpindi, Pakistan";
      phone = "+92 123 4567890";
      hours = "Mon-Sun: 8am - 10pm";
    };

    menuCategories.clear();
    popularItems.clear();

    let categories = [
      {
        emoji = "🍰";
        name = "Cakes";
        description = "Delicious cakes";
      },
      {
        emoji = "🥐";
        name = "Pastries";
        description = "Fresh pastries";
      },
    ];

    let items = [
      {
        name = "Chocolate Cake";
        description = "Rich chocolate cake";
        price = 1500;
      },
      {
        name = "Croissant";
        description = "Buttery croissant";
        price = 200;
      },
    ];

    for (category in categories.values()) {
      menuCategories.add(category.name, category);
    };
    for (item in items.values()) {
      popularItems.add(item.name, item);
    };
  };

  // Public read access - no authorization needed
  public query ({ caller }) func getShopInfo() : async ShopInfo {
    switch (shopInfo) {
      case (null) { Runtime.trap("Shop info not initialized") };
      case (?info) { info };
    };
  };

  // Public read access - no authorization needed
  public query ({ caller }) func getMenuCategories() : async [MenuCategory] {
    menuCategories.values().toArray();
  };

  // Public read access - no authorization needed
  public query ({ caller }) func getPopularItems() : async [PopularItem] {
    popularItems.values().toArray();
  };

  // Technical function for HTTP outcalls - no authorization needed
  public query ({ caller }) func transform(input : OutCall.TransformationInput) : async OutCall.TransformationOutput {
    OutCall.transform(input);
  };

  // Stripe integration management
  public query ({ caller }) func isStripeConfigured() : async Bool {
    stripeConfig != null;
  };

  public shared ({ caller }) func setStripeConfiguration(config : Stripe.StripeConfiguration) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can set Stripe configuration");
    };
    stripeConfig := ?config;
  };

  // Helper to retrieve the Stripe configuration
  func getStripeConfiguration() : Stripe.StripeConfiguration {
    switch (stripeConfig) {
      case (null) { Runtime.trap("Stripe not configured. Please, contact support."); };
      case (?config) { config };
    };
  };

  // User-only: Create Stripe checkout session
  public shared ({ caller }) func createCheckoutSession(items : [Stripe.ShoppingItem], successUrl : Text, cancelUrl : Text) : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create checkout sessions");
    };

    await Stripe.createCheckoutSession(getStripeConfiguration(), caller, items, successUrl, cancelUrl, transform);
  };

  // User-only: Check Stripe session status
  public shared ({ caller }) func getStripeSessionStatus(sessionId : Text) : async Stripe.StripeSessionStatus {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can check Stripe session status");
    };

    await Stripe.getSessionStatus(getStripeConfiguration(), sessionId, transform);
  };
};
