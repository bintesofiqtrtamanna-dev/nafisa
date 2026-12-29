export const FIRESTORE_RULES_TEXT = `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    // Global safety net: deny everything by default
    match /{document=**} {
      allow read, write: if false;
    }

    function isSignedIn() {
      return request.auth != null;
    }

    // Strictly locks admin access to the verified owner Gmail only
    function isAdmin() {
      return isSignedIn()
        && request.auth.token.email_verified == true
        && request.auth.token.email == 'bintesofiqtrtamanna@gmail.com';
    }

    function isValidId(id) {
      return id is string
        && id.size() >= 1
        && id.size() <= 128
        && id.matches('^[a-zA-Z0-9_\\\\-]+$');
    }

    function incoming() {
      return request.resource.data;
    }

    function existing() {
      return resource.data;
    }

    function isValidNetwork(val) {
      return val is string
        && val in ['Amazon', 'JVZoo', 'AdCombo', 'WarriorPlus', 'Other'];
    }

    function isValidCurrency(val) {
      return val is string
        && val in ['$', '৳', '€', '£'];
    }

    function isValidHttpsUrl(url) {
      return url is string
        && url.size() >= 10
        && url.size() <= 1000
        && url.matches('^https://.*');
    }

    function isValidImageUrl(url) {
      return url is string
        && url.size() <= 1000
        && (url == '' || url.matches('^(https://|asset:).*'));
    }

    function isValidProduct(data) {
      return data.keys().hasAll([
          'title', 'shortDescription', 'description', 'network',
          'category', 'price', 'currency', 'affiliateUrl',
          'imageUrl', 'featured', 'isActive', 'highlights',
          'createdBy', 'createdAt', 'updatedAt'
        ])
        && data.keys().hasOnly([
          'title', 'shortDescription', 'description', 'network',
          'category', 'price', 'originalPrice', 'currency',
          'affiliateUrl', 'imageUrl', 'rating', 'featured',
          'isActive', 'highlights', 'createdBy', 'createdAt', 'updatedAt'
        ])
        && data.title is string && data.title.size() >= 2 && data.title.size() <= 140
        && data.shortDescription is string && data.shortDescription.size() >= 5 && data.shortDescription.size() <= 260
        && data.description is string && data.description.size() >= 10 && data.description.size() <= 2000
        && isValidNetwork(data.network)
        && data.category is string && data.category.size() >= 2 && data.category.size() <= 60
        && data.price is number && data.price >= 0 && data.price <= 1000000
        && (!('originalPrice' in data) || (data.originalPrice is number && data.originalPrice >= 0 && data.originalPrice <= 1000000))
        && isValidCurrency(data.currency)
        && isValidHttpsUrl(data.affiliateUrl)
        && isValidImageUrl(data.imageUrl)
        && (!('rating' in data) || (data.rating is number && data.rating >= 0 && data.rating <= 5))
        && data.featured is bool
        && data.isActive is bool
        && data.highlights is list && data.highlights.size() <= 6
        && (data.highlights.size() == 0 || (data.highlights[0] is string && data.highlights[0].size() <= 160))
        && data.createdBy is string && data.createdBy.size() >= 1 && data.createdBy.size() <= 128
        && data.createdAt is timestamp
        && data.updatedAt is timestamp;
    }

    function isValidClick(data) {
      return data.keys().hasAll(['productId', 'network', 'createdAt'])
        && data.keys().hasOnly(['productId', 'network', 'createdAt'])
        && isValidId(data.productId)
        && isValidNetwork(data.network)
        && data.createdAt == request.time;
    }

    function isValidSiteSettings(data) {
      return data.keys().hasAll([
          'storeName', 'heroTitle', 'heroSubtitle', 'bannerText',
          'affiliateDisclosure', 'contactEmail', 'updatedAt'
        ])
        && data.keys().hasOnly([
          'storeName', 'heroTitle', 'heroSubtitle', 'bannerText',
          'affiliateDisclosure', 'contactEmail', 'updatedAt'
        ])
        && data.storeName is string && data.storeName.size() >= 2 && data.storeName.size() <= 80
        && data.heroTitle is string && data.heroTitle.size() >= 4 && data.heroTitle.size() <= 160
        && data.heroSubtitle is string && data.heroSubtitle.size() >= 10 && data.heroSubtitle.size() <= 360
        && data.bannerText is string && data.bannerText.size() <= 160
        && data.affiliateDisclosure is string && data.affiliateDisclosure.size() >= 10 && data.affiliateDisclosure.size() <= 600
        && data.contactEmail is string && data.contactEmail.size() <= 120
        && data.updatedAt is timestamp;
    }

    match /products/{productId} {
      allow get: if isValidId(productId) && (existing().isActive == true || isAdmin());
      allow list: if existing().isActive == true || isAdmin();

      allow create: if isAdmin()
        && isValidId(productId)
        && isValidProduct(incoming())
        && incoming().createdBy == request.auth.uid
        && incoming().createdAt == request.time
        && incoming().updatedAt == request.time;

      allow update: if isAdmin()
        && isValidId(productId)
        && isValidProduct(incoming())
        && incoming().createdBy == existing().createdBy
        && incoming().createdAt == existing().createdAt
        && incoming().updatedAt == request.time
        && incoming().diff(existing()).affectedKeys().hasOnly([
          'title', 'shortDescription', 'description', 'network',
          'category', 'price', 'originalPrice', 'currency',
          'affiliateUrl', 'imageUrl', 'rating', 'featured',
          'isActive', 'highlights', 'updatedAt'
        ]);

      allow delete: if isAdmin() && isValidId(productId);
    }

    match /affiliateClicks/{clickId} {
      allow get, list: if isAdmin();

      allow create: if isValidId(clickId)
        && isValidClick(incoming())
        && exists(/databases/$(database)/documents/products/$(incoming().productId))
        && get(/databases/$(database)/documents/products/$(incoming().productId)).data.isActive == true;

      allow update: if false;
      allow delete: if isAdmin() && isValidId(clickId);
    }

    match /siteSettings/{settingId} {
      allow get: if isValidId(settingId) && settingId == 'config';
      allow list: if false;

      allow create: if isAdmin()
        && settingId == 'config'
        && isValidSiteSettings(incoming())
        && incoming().updatedAt == request.time;

      allow update: if isAdmin()
        && settingId == 'config'
        && isValidSiteSettings(incoming())
        && incoming().updatedAt == request.time
        && incoming().diff(existing()).affectedKeys().hasOnly([
          'storeName', 'heroTitle', 'heroSubtitle', 'bannerText',
          'affiliateDisclosure', 'contactEmail', 'updatedAt'
        ]);

      allow delete: if false;
    }
  }
}`;
