/*
 * ATTENTION: The "eval" devtool has been used (maybe by default in mode: "development").
 * This devtool is neither made for production nor for readable output files.
 * It uses "eval()" calls to create a separate source file in the browser devtools.
 * If you are trying to read the output file, select a different devtool (https://webpack.js.org/configuration/devtool/)
 * or disable the default devtool with "devtool: false".
 * If you are looking for production-ready output files, see mode: "production" (https://webpack.js.org/configuration/mode/).
 */
/******/ (() => { // webpackBootstrap
/******/ 	"use strict";
/******/ 	var __webpack_modules__ = ({

/***/ "./src/js/agregarImagen.js":
/*!*********************************!*\
  !*** ./src/js/agregarImagen.js ***!
  \*********************************/
/***/ ((__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) => {

eval("__webpack_require__.r(__webpack_exports__);\n// Esto deshabilité\r\n//import { Dropzone } from 'dropzone'\r\n\r\nconst token = document.querySelector('meta[name=\"csrf-token\"]').getAttribute('content'); \r\n\r\nDropzone.options.imagen = {\r\n    acceptedFiles: \".jpg,.png,.gif\",\r\n    dictDefaultMessage: \"Arrastra una imagen o haz click para seleccionar una\" ,\r\n    maxFilesize: 5,\r\n    maxFiles: 1,\r\n    paralelsUploads: 1,\r\n    autoProcessQueue: false,\r\n    addRemoveLinks: true,\r\n    uploadMultiple: false,\r\n    dictRemoveFile: \"Eliminar imagen\",\r\n    dictCancelUpload: \"Cancelar carga\",\r\n    dictUploadCanceled: \"Carga cancelada\",\r\n    dictCancelUploadConfirmation: \"¿Seguro que quieres cancelar esta carga?\",\r\n    dictMaxFilesExceeded: \"Solo puedes subir una imagen\",\r\n    headers : {'CSRF-Token': token},\r\n    paramName : 'imagen',\r\n    init: function() {\r\n        const dropzone = this;\r\n        const btnPublicar = document.querySelector('#publicar');\r\n\r\n        btnPublicar.addEventListener('click', function() {\r\n            dropzone.processQueue();\r\n        })\r\n\r\n        dropzone.on('queuecomplete', function() {\r\n            if ( dropzone.getActiveFiles().length == 0 ) {\r\n                window.location.href = '/mis-propiedades'\r\n            }\r\n        })\r\n\r\n    }\r\n\r\n\r\n}\n\n//# sourceURL=webpack://bienesraices_mvc/./src/js/agregarImagen.js?");

/***/ })

/******/ 	});
/************************************************************************/
/******/ 	// The require scope
/******/ 	var __webpack_require__ = {};
/******/ 	
/************************************************************************/
/******/ 	/* webpack/runtime/make namespace object */
/******/ 	(() => {
/******/ 		// define __esModule on exports
/******/ 		__webpack_require__.r = (exports) => {
/******/ 			if(typeof Symbol !== 'undefined' && Symbol.toStringTag) {
/******/ 				Object.defineProperty(exports, Symbol.toStringTag, { value: 'Module' });
/******/ 			}
/******/ 			Object.defineProperty(exports, '__esModule', { value: true });
/******/ 		};
/******/ 	})();
/******/ 	
/************************************************************************/
/******/ 	
/******/ 	// startup
/******/ 	// Load entry module and return exports
/******/ 	// This entry module can't be inlined because the eval devtool is used.
/******/ 	var __webpack_exports__ = {};
/******/ 	__webpack_modules__["./src/js/agregarImagen.js"](0, __webpack_exports__, __webpack_require__);
/******/ 	
/******/ })()
;