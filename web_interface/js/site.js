// @ts-nocheck

/* =========================================================
   ESP8266 DEAUTHERK
   SITE.JS
   Original functions + Liquid Glass Sidebar
   ========================================================= */


/* =========================================================
   LANGUAGE
   ========================================================= */

var langJson = {};


/* =========================================================
   DOM HELPER
   ========================================================= */

function getE(name) {
	return document.getElementById(name);
}


/* =========================================================
   ESCAPE HTML
   ========================================================= */

function esc(str) {
	if (str) {
		return str.toString()
			.replace(/&/g, '&amp;')
			.replace(/</g, '&lt;')
			.replace(/>/g, '&gt;')
			.replace(/\"/g, '&quot;')
			.replace(/\'/g, '&#39;')
			.replace(/\//g, '&#x2F;');
	}

	return "";
}


/* =========================================================
   CONVERT LINE BREAKS
   ========================================================= */

function convertLineBreaks(str) {
	if (str) {
		str = str.toString();

		return str.replace(
			/(?:\r\n|\r|\n)/g,
			'<br>'
		);
	}

	return "";
}


/* =========================================================
   MESSAGE
   ========================================================= */

function showMessage(msg, closeAfter) {

	var elmt = getE("error");

	if (!elmt) {
		return;
	}

	elmt.innerHTML =
		esc(msg) +
		"<a onclick='closeMessage()' id='closeError'>x</a>";

	elmt.classList.remove("hide");
	elmt.classList.add("show");

	if (closeAfter !== undefined) {
		setTimeout(closeMessage, closeAfter);
	}
}


function closeMessage() {

	var elmt = getE("error");

	if (!elmt) {
		return;
	}

	elmt.innerHTML = "";

	elmt.classList.remove("show");
	elmt.classList.add("hide");
}


/* =========================================================
   AJAX / FILE LOADER
   ========================================================= */

function getFile(
	adr,
	callback,
	timeout,
	method,
	onTimeout,
	onError
) {

	/* Fallback */
	if (adr === undefined) {
		return;
	}

	if (callback === undefined) {
		callback = function () {};
	}

	if (timeout === undefined) {
		timeout = 8000;
	}

	if (method === undefined) {
		method = "GET";
	}

	if (onTimeout === undefined) {

		onTimeout = function () {

			showMessage(
				"ERROR: timeout loading file " + adr
			);
		};
	}

	if (onError === undefined) {

		onError = function () {

			showMessage(
				"ERROR: loading file: " + adr
			);
		};
	}


	/* Create request */

	var request = new XMLHttpRequest();


	/* Configure request */

	request.open(
		method,
		encodeURI(adr),
		true
	);

	request.timeout = timeout;

	request.ontimeout = onTimeout;

	request.onerror = onError;

	request.overrideMimeType(
		"application/json"
	);


	/* Response */

	request.onreadystatechange = function () {

		if (this.readyState === 4) {

			if (this.status === 200) {

				callback(
					this.responseText
				);
			}
		}
	};


	/* Send */

	request.send();


	/* Debug */

	console.log(adr);
}


/* =========================================================
   LANGUAGE GETTER
   ========================================================= */

function lang(key) {

	return convertLineBreaks(
		esc(langJson[key])
	);
}


/* =========================================================
   LANGUAGE PARSER
   ========================================================= */

function parseLang(fileStr) {

	try {

		langJson = JSON.parse(fileStr);

	} catch (error) {

		console.error(
			"Language JSON parse error:",
			error
		);

		return;
	}


	/*
	 * Update translated elements
	 */

	if (langJson["lang"] !== "en") {

		var elements =
			document.querySelectorAll(
				"[data-translate]"
			);

		for (
			var i = 0;
			i < elements.length;
			i++
		) {

			var element = elements[i];

			var key =
				element.getAttribute(
					"data-translate"
				);

			element.innerHTML =
				lang(key);
		}
	}


	/*
	 * Set HTML language
	 */

	var html =
		document.querySelector("html");

	if (html) {

		html.setAttribute(
			"lang",
			langJson["lang"]
		);
	}


	/*
	 * Reload current page data
	 */

	if (typeof load !== "undefined") {

		if (typeof load === "function") {

			load();
		}
	}
}


/* =========================================================
   LOAD LANGUAGE
   ========================================================= */

function loadLang() {

	var language = "vi";


	getFile(
		"lang/" + language + ".lang",

		parseLang,

		2000,

		"GET",

		function () {

			getFile(
				"lang/vi.lang",
				parseLang
			);
		},

		function () {

			getFile(
				"lang/vi.lang",
				parseLang
			);
		}
	);
}


/* =========================================================
   LIQUID GLASS SIDEBAR
   ========================================================= */

(function () {


	/* =====================================================
	   INITIALIZE
	   ===================================================== */

	function initGlassSidebar() {


		/*
		 * Prevent duplicate sidebar
		 */

		if (
			document.querySelector(
				".glass-sidebar"
			)
		) {

			return;
		}


		/*
		 * Find original navigation
		 */

		var oldNav =
			document.querySelector("nav");


		if (!oldNav) {

			return;
		}


		/*
		 * Read original links
		 *
		 * This preserves the original
		 * project navigation.
		 */

		var links =
			oldNav.querySelectorAll("a");


		/* =================================================
		   SIDEBAR
		   ================================================= */

		var sidebar =
			document.createElement("aside");

		sidebar.className =
			"glass-sidebar";

		sidebar.id =
			"glassSidebar";


		/* =================================================
		   SIDEBAR HEADER
		   ================================================= */

		var header =
			document.createElement("div");

		header.className =
			"glass-sidebar-header";


		header.innerHTML =
			'<div class="glass-sidebar-title">' +
				'ESP8266<br>' +
				'<span>DeautherK</span>' +
			'</div>' +

			'<button ' +
				'class="sidebar-close" ' +
				'id="sidebarClose" ' +
				'type="button" ' +
				'aria-label="Close menu">' +
				'×' +
			'</button>';


		/* =================================================
		   LINK CONTAINER
		   ================================================= */

		var linkContainer =
			document.createElement("div");

		linkContainer.className =
			"glass-sidebar-links";


		/* =================================================
		   COPY ORIGINAL LINKS
		   ================================================= */

		for (
			var i = 0;
			i < links.length;
			i++
		) {

			var original =
				links[i];

			var link =
				document.createElement("a");


			/*
			 * Href
			 */

			link.href =
				original.getAttribute(
					"href"
				) || "#";


			/*
			 * Target
			 */

			link.target =
				original.getAttribute(
					"target"
				) || "_self";


			/*
			 * Translation attributes
			 *
			 * Keep them because the
			 * language system may need them.
			 */

			var translate =
				original.getAttribute(
					"data-translate"
				);

			if (translate) {

				link.setAttribute(
					"data-translate",
					translate
				);
			}


			/*
			 * Copy displayed text
			 */

			link.innerHTML =
				original.innerHTML;


			/*
			 * Info link
			 */

			if (
				original.classList.contains(
					"right"
				)
			) {

				link.classList.add(
					"info-link"
				);
			}


			/*
			 * Add link
			 */

			linkContainer.appendChild(
				link
			);
		}


		/* =================================================
		   SIDEBAR FOOTER
		   ================================================= */

		var footer =
			document.createElement("div");

		footer.className =
			"glass-sidebar-footer";


		footer.innerHTML =
			"ESP8266 DeautherK<br>" +
			"<span>Liquid Glass UI</span>";


		/* =================================================
		   BUILD SIDEBAR
		   ================================================= */

		sidebar.appendChild(header);

		sidebar.appendChild(
			linkContainer
		);

		sidebar.appendChild(footer);


		/* =================================================
		   OVERLAY
		   ================================================= */

		var overlay =
			document.createElement("div");

		overlay.className =
			"glass-sidebar-overlay";

		overlay.id =
			"glassSidebarOverlay";


		/* =================================================
		   MENU BUTTON
		   ================================================= */

		var menuButton =
			document.createElement("button");

		menuButton.className =
			"menu-toggle";

		menuButton.id =
			"menuToggle";

		menuButton.type =
			"button";

		menuButton.setAttribute(
			"aria-label",
			"Open menu"
		);

		menuButton.setAttribute(
			"aria-expanded",
			"false"
		);


		/*
		 * Menu symbol
		 */

		menuButton.innerHTML =
			"☰";


		/* =================================================
		   INSERT ELEMENTS
		   ================================================= */

		document.body.insertBefore(
			sidebar,
			document.body.firstChild
		);

		document.body.insertBefore(
			overlay,
			sidebar.nextSibling
		);

		document.body.insertBefore(
			menuButton,
			document.body.firstChild
		);


		/* =================================================
		   OPEN SIDEBAR
		   ================================================= */

		function openSidebar() {

			sidebar.classList.add(
				"open"
			);

			overlay.classList.add(
				"show"
			);

			menuButton.setAttribute(
				"aria-expanded",
				"true"
			);

			document.body.classList.add(
				"sidebar-open"
			);
		}


		/* =================================================
		   CLOSE SIDEBAR
		   ================================================= */

		function closeSidebar() {

			sidebar.classList.remove(
				"open"
			);

			overlay.classList.remove(
				"show"
			);

			menuButton.setAttribute(
				"aria-expanded",
				"false"
			);

			document.body.classList.remove(
				"sidebar-open"
			);
		}


		/* =================================================
		   MENU EVENTS
		   ================================================= */

		menuButton.addEventListener(
			"click",
			function () {

				if (
					sidebar.classList.contains(
						"open"
					)
				) {

					closeSidebar();

				} else {

					openSidebar();
				}
			}
		);


		/* =================================================
		   CLOSE BUTTON
		   ================================================= */

		var closeButton =
			document.getElementById(
				"sidebarClose"
			);


		if (closeButton) {

			closeButton.addEventListener(
				"click",
				closeSidebar
			);
		}


		/* =================================================
		   OVERLAY CLICK
		   ================================================= */

		overlay.addEventListener(
			"click",
			closeSidebar
		);


		/* =================================================
		   SIDEBAR LINKS
		   ================================================= */

		var sidebarLinks =
			linkContainer.querySelectorAll(
				"a"
			);


		for (
			var j = 0;
			j < sidebarLinks.length;
			j++
		) {

			sidebarLinks[j].addEventListener(
				"click",
				function () {

					/*
					 * Close immediately on
					 * mobile/tablet.
					 */

					if (
						window.innerWidth <= 820
					) {

						closeSidebar();
					}
				}
			);
		}


		/* =================================================
		   CURRENT PAGE
		   ================================================= */

		var current =
			window.location.pathname
				.split("/")
				.pop();


		if (!current) {

			current =
				"scan.html";
		}


		/* =================================================
		   HIGHLIGHT CURRENT PAGE
		   ================================================= */

		for (
			var k = 0;
			k < sidebarLinks.length;
			k++
		) {

			var href =
				sidebarLinks[k]
					.getAttribute(
						"href"
					);


			if (!href) {

				continue;
			}


			var page =
				href
					.split("/")
					.pop();


			if (
				page === current
			) {

				sidebarLinks[k]
					.classList.add(
						"active"
					);
			}
		}


		/* =================================================
		   ESC KEY
		   ================================================= */

		document.addEventListener(
			"keydown",
			function (event) {

				if (
					event.key === "Escape"
				) {

					closeSidebar();
				}
			}
		);


		/* =================================================
		   WINDOW RESIZE
		   ================================================= */

		window.addEventListener(
			"resize",
			function () {

				/*
				 * If screen becomes desktop,
				 * make sure the mobile
				 * overlay does not remain.
				 */

				if (
					window.innerWidth > 820
				) {

					closeSidebar();
				}
			}
		);
	}


	/* =====================================================
	   DOM READY
	   ===================================================== */

	if (
		document.readyState ===
		"loading"
	) {

		document.addEventListener(
			"DOMContentLoaded",
			initGlassSidebar
		);

	} else {

		initGlassSidebar();
	}

})();