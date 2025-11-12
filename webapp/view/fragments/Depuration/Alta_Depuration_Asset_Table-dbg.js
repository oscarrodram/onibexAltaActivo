sap.ui.define([
	"sap/ui/model/json/JSONModel",
	"sap/ui/core/Fragment",
	"sap/m/MessageBox",
	"sap/ui/model/Filter",
	"sap/ui/core/ListItem",
	"sap/ui/core/format/NumberFormat",
	"sap/ui/core/message/Message"
], function (JSONModel, Fragment, MessageBox, Filter, ListItem, NumberFormat, Message) {
	"use strict";
	

	return  { 
		
		onUpdateField: function (oEvent) {
				if(oEvent && oEvent.getSource() && ( oEvent.getSource() instanceof sap.m.Input || oEvent.getSource() instanceof sap.m.StepInput) ) {
				let oControl = oEvent.getSource(), 
					sPath = oControl.getBindingContext("Alta") ? oControl.getBindingContext("Alta").getPath() + "/" + oControl.getName() : "";
					
					//if(oControl.getSelectedKey()) {
						
						//SetState as None
						//oControl.getValueState() === "Error" ? oControl.setValueState("None") : null;
					
							 if (oControl.getName() === "AFCuenta") {
								
								sPath = oControl.getBindingContext("Alta") ? oControl.getBindingContext("Alta").getPath() + "/ClasAF" : "";
								
								if(sPath) {
								
								let oControlBindingObject = oControl.getBindingContext("Alta").getObject(),
								    sSelectedClasAF = oControl.getSelectedItem() ? 
								    sap.ui.getCore().byId(oControl.getSelectedItem()).getBindingContext("AFCuentaFilteredCatalog").getProperty("ClaseAF") : "";
																							 
								oControl.getBindingContext("Alta").getModel().setProperty(sPath, sSelectedClasAF);
								
								//this._calculateSum("Both"); //Sumar Cantidades
								}
								
							}
					
					// } else {
					 	
					//  	oControl.setValueState("Error");
					//  	this._oMessageManager.addMessages(new Message({id: oControl.getId().split("--").pop(), type: "Error", target: oControl.getId() + "/selectedKey"}));
					 	
					// 	oControl.setSelectedKey();
					//  }
					 
					this._calculateSum(oControl.getName());
					
			} else if(oEvent && oEvent.getSource() && oEvent.getSource() instanceof sap.m.ComboBox) {
				let	oControl = oEvent.getSource(), 
					sPath = oControl.getBindingContext("Alta") ? oControl.getBindingContext("Alta").getPath() + "/" + oControl.getName() : "/" + oControl.getName();
					
			}
		}
		
	};
},true);