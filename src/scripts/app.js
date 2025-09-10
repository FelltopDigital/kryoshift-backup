$(function(){

	console.log('%c Rich Cronin', 'font-size: 24px; color: #455CE9');
	console.log('%c richcronin.co.uk', 'font-size: 12px; color: #455CE9');

	const body 				= $('body');
	const header 			= $('.site-header');
	const footer 			= $('.site-footer');
	const tablet_breakpoint = 1024;
	const mobile_breakpoint = 640;

	function getParameterByName( name ) {
      name = name.replace(/[\[]/,"\\\[").replace(/[\]]/,"\\\]");
      var regexS = "[\\?&]"+name+"=([^&#]*)";
      var regex = new RegExp( regexS );
      var results = regex.exec( window.location.href );
      if( results == null )
        return "";
      else
        return decodeURIComponent(results[1].replace(/\+/g, " "));
    }

    $(document).on('click', '.j-menu-toggle', function(){

    	body.toggleClass('menu-open');

    });

    // if ($(window).width() < tablet_breakpoint) {
    // }

    // var cartOpen = getParameterByName("cart");

    // if ( cartOpen.length ){
    // 	body.addClass('cart-expanded');
	// }

	$(document).on('click', '[data-add-to-cart]', function(e){

		e.preventDefault();

		var vid = $(this).data('vid');
		var qty = $(this).data('qty');
		var _this = $(this);
		var _this_text = $(this).text();
		var properties = '';

		console.log(vid, qty);

		
		CartJS.addItem(vid, qty, properties, {
            "success": function(data, textStatus, jqXHR) {
                console.log('added to basket');
                $('body').addClass('has-cart-items');
                _this.text('Added!');
                $('.site-header .header-flex .controls .cart-icon').addClass('active');
                setTimeout(function(){
                	_this.text(_this_text);
                }, 2000);
            },
            "error": function(jqXHR, textStatus, errorThrown) {
                console.log('cart js Error');
            }
        });

	});

    setTimeout(() => {
        $('.product-template .page-width').addClass('loaded');
    }, 500);

});