sap.ui.define([
	"sap/ui/model/json/JSONModel",
	"sap/ui/Device"
], function (JSONModel, Device) {
	"use strict";
	
	const sAltaModelPath = jQuery.sap.getModulePath("crown.altactivofijo","/model/altactfijo.json"),
		  sViewModelPath = jQuery.sap.getModulePath("crown.altactivofijo","/model/altaViewProperties.json");

	return {
		
		sAltaModelPath: sAltaModelPath,
		sViewModelPath: sViewModelPath,

		createDeviceModel: function () {
			var oModel = new JSONModel(Device);
			oModel.setDefaultBindingMode("OneWay");
			return oModel;
		}

	};
});