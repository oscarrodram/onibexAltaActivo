sap.ui.define([
	"sap/ui/core/UIComponent",
	"sap/ui/Device",
	"crown/altactivofijo/model/models",
	"sap/m/MessageBox",
	"sap/ui/model/json/JSONModel"
], function (UIComponent, Device, models, MessageBox, JSONModel) {
	"use strict";

	return UIComponent.extend("crown.altactivofijo.Component", {

		metadata: {
			manifest: "json"
		},

		/**
		 * The component is initialized by UI5 automatically during the startup of the app and calls the init method once.
		 * @public
		 * @override
		 */
		init: function () {
			// call the base component's init function
			UIComponent.prototype.init.apply(this, arguments);
			// enable routing
//			this.getRouter().initialize();

			// set the device model
			this.setModel(models.createDeviceModel(), "device");
		},
		
			/**
		 * Get error message from responce.
		 * @param {object} error - oData error responce.
		 * @return {string} Message text.
		 */
		_parseErrorText: function (error) {
			var errorText = "";
			if (error.statusCode === 500) {
				var messageTagRegex = new RegExp('<message xml:lang=".{1,}">');
				errorText = error.responseText.split(messageTagRegex)[1] ? error.responseText.split(messageTagRegex)[1].split("</message>")[0] : error.responseText;
			} else {
				errorText = JSON.parse(error.responseText).error.message.value;
			}
			if (!errorText) {
				errorText = this._commonErrorMsg();
			}
			return errorText;
		},
		
		/**
		 * Get common message text in case responce parce was not successfully.
		 * @return {string} Common message text.
		 */
		_commonErrorMsg: function () {
			return "Unexpected problem occurred." + "\n" + "Please contact IT team";
		},
		
		/**
		 * Restart View as new Alta.
		 * @param {void}.
		 */
		
		restartView: function() {
			this.setModel(new JSONModel(models.sViewModelPath).setDefaultBindingMode("OneWay"),"View");
			this.setModel(new JSONModel(models.sAltaModelPath),"Alta");
		},
		
		_setUserInfo: function () {
			this.getModel("Alta").setProperty("/Requester", this.getModel("User").getProperty("/name"));
			this.getModel("Alta").setProperty("/RequesterEmail", this.getModel("User").getProperty("/email"));	
		}
		
	});
});