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
					//oControl.getBindingContext("Alta").getModel().setProperty(sPath, oEvent.getParameter("value"));
					
					//if(oControl.getSelectedKey()) {
						
						//SetState as None
						//oControl.getValueState() === "Error" ? oControl.setValueState("None") : null;
					
							if(oControl.getName() === "AFEC") {
								
								let oAssetControl = sap.ui.getCore().byId(oControl.getId().replace("AFEC","AFCuenta"));
								var societyFilter = this.getView().getModel("Alta").getProperty("/societyCode");
								this.loadEntity("SAPAFCatalogs", "AFCuentaFilteredCatalog", "/AssetSet", [new Filter("IAsset", "EQ", oControl.getValue()), 
																										 new Filter("SocietyCode", "EQ", societyFilter)], oAssetControl);
								
							} else if (oControl.getName() === "AFCuenta") {
								
								sPath = oControl.getBindingContext("Alta") ? oControl.getBindingContext("Alta").getPath() : "";
								
								if(sPath) {
								let oControlBindingObject = oControl.getBindingContext("Alta").getObject(),
								    oNewControlBindingObject = {},
								    
								    oSelectedBindingObject = oEvent.getParameter("selectedRow") ? 
								    oEvent.getParameter("selectedRow").getBindingContext("AFCuentaFilteredCatalog").getObject() : 
								    oEvent.getParameter("selectedItem") ? 
								    oEvent.getParameter("selectedItem").getBindingContext("AFCuentaFilteredCatalog").getObject() :
								    oControl.getSelectedItem() ? 
								    sap.ui.getCore().byId(oControl.getSelectedItem()).getBindingContext("AFCuentaFilteredCatalog").getObject() : {};
								
								
								oNewControlBindingObject = Object.assign(oControlBindingObject, {Division: oSelectedBindingObject.Division,
																								 CeCo: oSelectedBindingObject.CenCos,
																								 ClasAF: oSelectedBindingObject.ClaseAF,
																								 NomAF: oSelectedBindingObject.NombreAF,
																								 NumSer: oSelectedBindingObject.NumSerie ? oSelectedBindingObject.NumSerie : " ",
																								 Modelo: oSelectedBindingObject.Modelo ? oSelectedBindingObject.Modelo : " "
																								 });
																								 
								oControl.getBindingContext("Alta").getModel().oData.data[sPath.substr(sPath.length - 1)] = oNewControlBindingObject;
								
								}
								
								this._calculateSum("Both"); //Sumar Cantidades
				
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
					oControl.getBindingContext("Alta") ? oControl.getBindingContext("Alta").getModel().setProperty(sPath, oControl.getSelectedKey()) : 
					oControl.getModel("Alta").setProperty(sPath, oControl.getSelectedKey());
			}
		}
		
	};
},true);