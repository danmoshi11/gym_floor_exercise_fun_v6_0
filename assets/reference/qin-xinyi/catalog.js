/* Data-only pack bootstrap. Shared loading and validation live outside athlete data. */
(function(root){'use strict';const node=typeof module==='object'&&module.exports,loader=node?require("../../../src/motion/reference_asset_catalog"):root.ReferenceAssetCatalog;
const catalog=loader.create(node?{manifestPath:require('node:path').join(__dirname,'catalog.json')}:{manifestURL:new URL('catalog.json',document.currentScript.src).href});
if(node)module.exports=catalog;else root.QinAssetCatalog=catalog;
})(typeof window==='object'?window:globalThis);
