document.addEventListener('DOMContentLoaded', () => {
  const productMultipliers = JSON.parse(document.getElementById('product-multipliers').textContent);
  const productExclusions = JSON.parse(document.getElementById('product-exclusions').textContent);
  const configRight = document.querySelector('.section-configurator__right');
  const configRightHeader = document.querySelector('.section-configurator__right-header h3');
  const proceedBtn = document.querySelector('button#proceed-button');
  const makeChangesBtn = document.querySelector('button#make-changes-button');
  const masterProductId = document.getElementById('master-product-id')?.value;
  const configLeftImage = document.querySelector('.section-configurator__left-image img');
  const sectionConfigurator = document.querySelector('.section-configurator');

    // Wait for CSS to load, then fade in image, then add loaded class
  if (document.readyState === 'complete') {
    // CSS is already loaded
    setInitialCaseImage();
  } else {
    // Wait for CSS to load
    window.addEventListener('load', () => {
      setInitialCaseImage();
    });
  }

  function isDesktop() {
    return window.innerWidth >= 1024;
  }

  function updateTotalPrice() {
    let total = 0;

    // 1. Add up all select dropdown component(s)
    document.querySelectorAll('select').forEach(select => {
      const selectedOption = select.options[select.selectedIndex];
      const rawPrice = selectedOption?.dataset?.price;
      const productTitle = selectedOption?.textContent?.trim();

      // console.log('selectedOption', selectedOption.textContent);
      // console.log('rawPrice', rawPrice);
      

      if (rawPrice && productTitle) {
        const multiplier = productMultipliers[productTitle] || 1;
        // Remove commas from price before parsing
        const cleanPrice = rawPrice.replace(/,/g, '');
        const parsedPrice = parseFloat(cleanPrice);
        // console.log('Parsed price for', productTitle, ':', parsedPrice, 'Multiplier:', multiplier);
        total += parsedPrice * multiplier;
      }
    });

    // 2. Add in the centered case from the carousel
    const centerCase = document.querySelector('.case-carousel .slick-center');
    if (centerCase) {
      const casePriceRaw = centerCase.dataset.price;
      const caseTitle = centerCase.dataset.title?.trim();

      if (casePriceRaw && caseTitle) {
        // Remove commas from price before parsing
        const cleanCasePrice = casePriceRaw.replace(/,/g, '');
        const casePrice = parseFloat(cleanCasePrice);
        const multiplier = productMultipliers[caseTitle] || 1;
        // console.log('Case price for', caseTitle, ':', casePrice, 'Multiplier:', multiplier);
        if (!isNaN(casePrice)) {
          total += casePrice * multiplier;
        }
      }
    }

    // 3. Update DOM
    const priceEl = document.querySelector('.price-tag span');
    if (priceEl) {
      priceEl.textContent = total.toFixed(2);
    }
  }

  function autoSelectCheapestOptions() {
    document.querySelectorAll('.section-configurator__form-section').forEach(section => {
      const selects = section.querySelectorAll('select');

      selects.forEach(select => {
        let cheapestIndex = -1;
        let cheapestPrice = Infinity;

        for (let i = 0; i < select.options.length; i++) {
          const option = select.options[i];
          const price = parseFloat(option.dataset.price);

          if (!isNaN(price) && price < cheapestPrice) {
            cheapestPrice = price;
            cheapestIndex = i;
          }
        }

        if (cheapestIndex !== -1) {
          select.selectedIndex = cheapestIndex;

          const check = select.closest('.section-configurator__form-section-inner')
                              .querySelector('.section-configurator__form-check');
          if (check) {
            check.classList.remove('form-check--hidden');
          }

          select.dispatchEvent(new Event('change'));
        }
      });
    });
  }

  document.getElementById('reset-configurator').addEventListener('click', function () {
    document.querySelectorAll('.section-configurator__form-section').forEach(section => {
      const selects = section.querySelectorAll('select');
      const selectInners = section.querySelectorAll('.section-configurator__form-section-inner');
      for (let i = 1; i < selectInners.length; i++) {
        selectInners[i].remove();
      }

      selects.forEach(select => {
        select.selectedIndex = 0;
      });

      section.querySelectorAll('.section-configurator__form-check').forEach(check => {
        check.classList.add('form-check--hidden');
      });
    });

    updateTotalPrice();
  });

  function attachSelectListeners(selectEl) {
    const type = selectEl.closest('.section-configurator__form-section')?.dataset?.component;

    selectEl.addEventListener('change', function () {

      const customSelect = selectEl.parentElement.querySelector('.section-configurator__custom-select');
      if (customSelect) {
        customSelect.querySelector('.section-configurator__custom-select__trigger').children[0].textContent = this.options[this.selectedIndex].textContent.trim();
      }

      if (type === 'Motherboard') {
        const ssdSlots = parseInt(this.options[this.selectedIndex].getAttribute('data-ssd')) || 1;
        const ramSlots = parseInt(this.options[this.selectedIndex].getAttribute('data-ram')) || 1;

        const ssdSection = document.querySelector('[data-component="Storage"]');
        if (ssdSection) {
          const existingSsdOuter = ssdSection.querySelector('.section-configurator__form-section-outer');
          if (existingSsdOuter) {
            const existingSsdSelects = existingSsdOuter.querySelectorAll('.section-configurator__form-section-inner');
            for (let i = 1; i < existingSsdSelects.length; i++) {
              existingSsdSelects[i].remove();
            }
            for (let i = 1; i < ssdSlots; i++) {
              const newSelectBlock = existingSsdSelects[0].cloneNode(true);
              const newSelect = newSelectBlock.querySelector('select');
              const newCustomSelect = newSelectBlock.querySelector('.section-configurator__custom-select');
              const newCustomTrigger = newCustomSelect.querySelector('.section-configurator__custom-select__trigger div');
              const newCustomOptions = newCustomSelect.querySelector('.section-configurator__custom-select__options');
              
              // Reset native select
              newSelect.selectedIndex = 0;
              
              // Reset custom select trigger text
              newCustomTrigger.textContent = 'Required';
              
              // Reset custom select options
              const options = newCustomOptions.querySelectorAll('.section-configurator__custom-select__option');
              options.forEach(option => {
                option.addEventListener('click', function() {
                  selectCustomOption(option);
                });
              });
              
              // Add click handler to new custom select triggers
              newCustomSelect.querySelector('.section-configurator__custom-select__trigger').addEventListener('click', function() {
                toggleCustomSelect(newCustomSelect);
              });
              
              existingSsdOuter.appendChild(newSelectBlock);
              attachSelectListeners(newSelect);
            }
          }
        }

        const dramSection = document.querySelector('[data-component="DRAM"]');
        if (dramSection) {
          const existingDramOuter = dramSection.querySelector('.section-configurator__form-section-outer');
          if (existingDramOuter) {
            const existingDramSelects = existingDramOuter.querySelectorAll('.section-configurator__form-section-inner');
            for (let i = 1; i < existingDramSelects.length; i++) {
              existingDramSelects[i].remove();
            }
            for (let i = 1; i < ramSlots; i++) {
              const newSelectBlock = existingDramSelects[0].cloneNode(true);
              const newSelect = newSelectBlock.querySelector('select');
              const newCustomSelect = newSelectBlock.querySelector('.section-configurator__custom-select');
              const newCustomTrigger = newCustomSelect.querySelector('.section-configurator__custom-select__trigger div');
              const newCustomOptions = newCustomSelect.querySelector('.section-configurator__custom-select__options');
              
              // Reset native select
              newSelect.selectedIndex = 0;
              
              // Reset custom select trigger text
              newCustomTrigger.textContent = 'Required';
              
              // Reset custom select options
              const options = newCustomOptions.querySelectorAll('.section-configurator__custom-select__option');
              options.forEach(option => {
                option.addEventListener('click', function() {
                  selectCustomOption(option);
                });
              });
              
              // Add click handler to new custom select trigger
              newCustomSelect.querySelector('.section-configurator__custom-select__trigger').addEventListener('click', function() {
                toggleCustomSelect(newCustomSelect);
              });
              
              existingDramOuter.appendChild(newSelectBlock);
              attachSelectListeners(newSelect);
            }
          }
        }
      }

      if (this.value !== "Required") {
        this.parentElement.nextElementSibling.classList.remove('form-check--hidden');
      }

      updateTotalPrice();
      checkForIncompatibilities();
    });
  }

  function checkForIncompatibilities() {

    // console.log('productExclusions', productExclusions);

    const selectedProducts = {};
    const incompatibleComponents = new Set();
  
    // Collect selected dropdowns
    document.querySelectorAll('select').forEach(select => {
      const selectedOption = select.options[select.selectedIndex];
      const title = selectedOption?.textContent?.trim();
      const sku = selectedOption?.getAttribute('data-sku')?.trim();
  
      if (title && sku && title !== 'Required') {
        selectedProducts[sku] = { select, title };
      }
    });
  
    // Collect selected case
    const currentCase = document.querySelector('.case-carousel .slick-current');
    const caseTitle = currentCase?.dataset.title?.trim();
    const caseSku = currentCase?.dataset.sku?.trim();
  
    if (caseTitle && caseSku) {
      selectedProducts[caseSku] = { select: currentCase, title: caseTitle };
      // console.log(`✅ Added CASE to selectedProducts: ${caseSku} - ${caseTitle}`);
    }
  
    // Reset all error styles and messages
    document.querySelectorAll('select').forEach(select => {
      select.parentElement.querySelector('p.error-message')?.classList.add('error-message--hidden');
      select.classList.remove('error');
      const wrapper = select.parentElement?.querySelector('.section-configurator__custom-select');
      if (wrapper) wrapper.classList.remove('error');
    });
  
    document.querySelectorAll('.slick-slide').forEach(slide => {
      slide.classList.remove('error');
    });
  
    proceedBtn.classList.remove('disabled');
    const centerCase = document.querySelector('.case-carousel .slick-center');
    if (centerCase) centerCase.classList.remove('error');
  
    // Check for incompatibilities
    Object.entries(selectedProducts).forEach(([sku, { select, title }]) => {
      let exclusions = productExclusions[String(sku)]?.exclusions || [];
      
      // Parse exclusions if they're stored as a string array
      if (exclusions.length === 1 && typeof exclusions[0] === 'string') {
        try {
          // Remove the outer brackets and split by semicolon, then clean up quotes
          const exclusionString = exclusions[0].replace(/^\[|\]$/g, '');
          exclusions = exclusionString.split(';').map(id => id.trim().replace(/"/g, ''));
        } catch (e) {
          console.warn('Failed to parse exclusions for', sku, exclusions);
          exclusions = [];
        }
      }
  
      Object.entries(selectedProducts).forEach(([otherSku, { select: otherSelect, title: otherTitle }]) => {
        if (sku === otherSku) return;
  
        let reverseExclusions = productExclusions[String(otherSku)]?.exclusions || [];
        
        // Parse reverse exclusions if they're stored as a string array
        if (reverseExclusions.length === 1 && typeof reverseExclusions[0] === 'string') {
          try {
            // Remove the outer brackets and split by semicolon, then clean up quotes
            const exclusionString = reverseExclusions[0].replace(/^\[|\]$/g, '');
            reverseExclusions = exclusionString.split(';').map(id => id.trim().replace(/"/g, ''));
          } catch (e) {
            console.warn('Failed to parse reverse exclusions for', otherSku, reverseExclusions);
            reverseExclusions = [];
          }
        }
  
        const isIncompatible =
          exclusions.includes(String(otherSku)) || reverseExclusions.includes(String(sku));
  
        // console.log(`Checking ${sku} ↔ ${otherSku}`, {
        //   exclusions,
        //   reverseExclusions,
        //   isIncompatible
        // });
  
        if (isIncompatible) {
          proceedBtn.classList.add('disabled');
  
          const selectComponent =
            select.closest('.section-configurator__form-section')?.dataset.component || title;
          const otherComponent =
            otherSelect.closest('.section-configurator__form-section')?.dataset.component || otherTitle;
  
          // Apply error styles
          [select, otherSelect].forEach(el => {
            el.classList.add('error');
            const wrapper = el.parentElement?.querySelector('.section-configurator__custom-select');
            if (wrapper) wrapper.classList.add('error');
          });
  
          // Show error messages
          const errMsg1 = select.parentElement.querySelector('p.error-message');
          const errMsg2 = otherSelect.parentElement.querySelector('p.error-message');
  
          if (errMsg1) {
            const span = errMsg1.querySelector('span');
            if (span) {
              span.textContent = otherComponent;
              errMsg1.classList.remove('error-message--hidden');
            }
          }
  
          if (errMsg2) {
            const span = errMsg2.querySelector('span');
            if (span) {
              span.textContent = selectComponent;
              errMsg2.classList.remove('error-message--hidden');
            }
          }
  
          incompatibleComponents.add(selectComponent);
          incompatibleComponents.add(otherComponent);
        }
      });
    });
  
    // Update popup summary
    const incompatibleComponentsSpan = document.querySelector(
      '.section-configurator__popup-overlay-incompatible-components'
    );
    if (incompatibleComponentsSpan) {
      const list = Array.from(incompatibleComponents);
      incompatibleComponentsSpan.textContent =
        list.length === 0
          ? ''
          : list.length === 1
          ? list[0]
          : `${list.slice(0, -1).join(', ')} and ${list.slice(-1)[0]}`;
    }
  }  
  
  async function clickProceedBtn(e) {
    e.preventDefault();
    if (e.target.classList.contains('disabled')) {

      // Get all selects with errors and log their product titles
      const errorSelects = document.querySelectorAll('select.error');
      if (errorSelects.length > 0) {
        errorSelects.forEach((select, index) => {
          const selectedOption = select.options[select.selectedIndex];
          const productTitle = selectedOption?.textContent?.trim();
          const componentType = select.closest('.section-configurator__form-section')?.dataset.component;
        });

        const incompatibleComponentsSpan = document.querySelector('.section-configurator__popup-overlay-incompatible-components');
        incompatibleComponentsSpan.textContent = 'The following components are incompatible: ' + Array.from(errorSelects).map(select => select.options[select.selectedIndex].textContent.trim()).join(' and ');
      } else {
        // console.log('✅ No selects with errors found');
      }
      document.querySelector('.section-configurator__popup-overlay-wrapper').classList.remove('hide-popup');
    } else if (e.target.innerText.includes("summary")) {
      // Disable button while waiting for response
      proceedBtn.disabled = true;
      proceedBtn.textContent = 'Processing...';

      // Gather selected component info
      const components = {};
      const componentInfo = {}; // Store component titles and categories for line item properties
      // Define component types that should always be arrays
      const alwaysArrayTypes = ["SSD", "DRAM"];
      
      document.querySelectorAll('select').forEach(select => {
        const selectedOption = select.options[select.selectedIndex];
        if (selectedOption && selectedOption.textContent !== 'Required') {
          const componentType = select.closest('.section-configurator__form-section')?.dataset.component;
          const variantId = `gid://shopify/ProductVariant/${selectedOption.getAttribute('data-variant-id')}`;
          const productTitle = selectedOption.textContent.trim();
          
          // Store title and category info for line item properties
          if (componentInfo[componentType]) {
            if (!Array.isArray(componentInfo[componentType])) {
              componentInfo[componentType] = [componentInfo[componentType]];
            }
            componentInfo[componentType].push(productTitle);
          } else {
            if (alwaysArrayTypes.includes(componentType)) {
              componentInfo[componentType] = [productTitle];
            } else {
              componentInfo[componentType] = productTitle;
            }
          }
          
          // If this component type already exists, add to array
          if (components[componentType]) {
            if (!Array.isArray(components[componentType])) {
              components[componentType] = [components[componentType]];
            }
            components[componentType].push(variantId);
          } else {
            // For component types that should always be arrays, initialize as array
            if (alwaysArrayTypes.includes(componentType)) {
              components[componentType] = [variantId];
            } else {
              components[componentType] = variantId;
            }
          }
        }
      });

      const centerCase = document.querySelector('.case-carousel .slick-center');
      if (centerCase) {
        components["Case"] = `gid://shopify/ProductVariant/${centerCase.getAttribute("data-variant-id")}`;
        componentInfo["Case"] = centerCase.dataset.title?.trim();
      }

      // Store component info for line item properties
      window._componentInfo = componentInfo;
      window._generatedVariantId = null;
      
      // Get total price from UI
      const totalPriceText = document.querySelector('.price-tag span')?.textContent;
      const totalPrice = parseFloat(totalPriceText);

      if (!totalPrice || Object.keys(components).length === 0) {
        alert("Please select all required components first.");
        proceedBtn.disabled = false;
        proceedBtn.textContent = 'View summary';
        return;
      } 

      // Send to Gadget
      try {
        const response = await fetch(`/apps/configurator/${window.Shopify.shop}/configure`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            components,
            presentedPrice: totalPrice,
            masterProductId
          })
        });

        if (!response.ok) {
          if (response.status >= 400 && response.status < 500) {
            console.error("Client error:", response.status);
            alert("Please check your configuration and try again.");
            proceedBtn.disabled = false;
            proceedBtn.textContent = 'View summary';
            return;
          } else if (response.status >= 500) {
            const errorData = await response.json();
            console.error("Server error:", errorData);
            alert("Server error: " + (errorData.error || "Something went wrong. Please try again."));
            proceedBtn.disabled = false;
            proceedBtn.textContent = 'View summary';
            return;
          }
        }

        const result = await response.json();
        
        if (result.generatedProduct?.variantId) {
          // Store the variant ID for the next click
          window._generatedVariantId = result.generatedProduct.variantId.replace("gid://shopify/ProductVariant/", "");
          
          // Check if price matches
          if (!result.priceMatchesFrontend) {
            console.warn("Price mismatch detected. Frontend: " + totalPrice + ", Backend: " + result.calculatedPrice);
          }
          
          // Update UI only after successful response
          configRight.classList.add('summary-styling');
          configRightHeader.innerText = "Order Summary";
          proceedBtn.textContent = 'Add To Basket';
          proceedBtn.disabled = false;
        } else {
          console.error("Invalid response format:", result);
          alert("Something went wrong creating your configuration. Please try again.");
          proceedBtn.disabled = false;
          proceedBtn.textContent = 'View summary';
        }
      } catch (error) {
        console.error("Error calling Gadget:", error);
        alert("Something went wrong. Please try again.");
        proceedBtn.disabled = false;
        proceedBtn.textContent = 'View summary';
      }
    } else if (e.target.innerText.includes("Add To Basket")) {
      // If we have a variant ID from earlier
      if (window._generatedVariantId) {
        proceedBtn.disabled = true;
        proceedBtn.textContent = 'Adding to cart...';
        
        try {
          // Prepare line item properties from stored component info
          const properties = {};
          const componentInfo = window._componentInfo || {};
          
          Object.entries(componentInfo).forEach(([category, titles]) => {
            if (Array.isArray(titles)) {
              // Handle array types like SSD and DRAM
              titles.forEach((title, index) => {
                properties[`${category} ${index + 1}`] = title;
              });
            } else {
              // Handle single items
              properties[category] = titles;
            }
          });
          
          const cartData = await sendCartRequest({
            items: [{
              id: window._generatedVariantId,
              quantity: 1,
              properties: properties
            }]
          });
          
          window.location.href = '/cart';
        } catch (error) {
          console.error("Failed to add to cart:", error);
          alert("Failed to add to cart: " + error.message);
          proceedBtn.disabled = false;
          proceedBtn.textContent = 'Add To Basket';
        }
      } else {
        alert("No configuration found. Please go back and click View Summary again.");
      }
    }
  }

  makeChangesBtn.addEventListener('click', function () {
    document.querySelector('.section-configurator__popup-overlay-wrapper').classList.add('hide-popup');
  });

  // Retry handler
  function sendCartRequest(payload, retries = 3, delay = 1000) {
    return fetch('/cart/add.js', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify(payload)
    })
      .then(async response => {
        const data = await response.json();
        if (!response.ok) {
          if (response.status === 429 && retries > 0) {
            console.warn(`🕒 Rate limited. Retrying in ${delay}ms...`);
            return new Promise(resolve => setTimeout(resolve, delay)).then(() =>
              sendCartRequest(payload, retries - 1, delay * 2)
            );
          }
          throw new Error(data.description || `HTTP error! status: ${response.status}`);
        }
        return data;
      });
  }
  
  
  $('.case-carousel').slick({
	    infinite: false,
	    slidesToShow: 5,
	    slidesToScroll: 1,
	    dots: false,
      initialSlide: 1,
	    arrows: true,
	    autoplay: false,
	    centerMode: true,
	    variableWidth: false,
	    mobileFirst: true,
	    prevArrow: '<button type="button" class="slick-prev"><img src="https://kryoshift.myshopify.com/cdn/shop/t/4/assets/select-chevron.svg" alt="Previous"></button>',
	    nextArrow: '<button type="button" class="slick-next"><img src="https://kryoshift.myshopify.com/cdn/shop/t/4/assets/select-chevron.svg" alt="Next"></button>',
	    responsive: [
	      { breakpoint: 768, settings: { slidesToShow: 1 } },
	      { breakpoint: 840, settings: {
	      		slidesToShow: 3,
	      		variableWidth: false
	      	}
	      },
	      { breakpoint: 1024, settings: { slidesToShow: 5, variableWidth: false } },
	      { breakpoint: 1300, settings: { slidesToShow: 5, variableWidth: false } }
	    ]
  });

  function changeConfigImage(image) {
    $(configLeftImage).fadeOut(300, function() {
      configLeftImage.src = image;
      $(this).fadeIn(300);
    });
  }

  function setInitialCaseImage() {
    // Hide image initially
    configLeftImage.style.opacity = '0';
    
    // Wait for slick carousel to be initialized
    setTimeout(() => {
      const centerCase = document.querySelector('.case-carousel .slick-center');
      if (centerCase) {
        const image = centerCase.dataset.image;
        if (image) {
          configLeftImage.src = image;
          // Fade in the image
          configLeftImage.style.opacity = '1';
          
          // Add loaded class after image has faded in to prevent layout shift
          setTimeout(() => {
            sectionConfigurator.classList.add('loaded');
          }, 300); // Match the CSS transition duration
        }
      }
    }, 100);
  }

  // Slide to clicked case
  $('.case-carousel').on('click', '.slick-slide', function () {
    const $clickedSlide = $(this);
    const $carousel = $('.case-carousel');
    const slickInstance = $carousel.slick('getSlick');
    let targetIndex = $clickedSlide.data('slick-index');
    
    // console.log('Slide clicked - Original Index:', targetIndex, 'Current Index:', slickInstance.currentSlide);
    
    // Handle infinite loop - if index is negative, we need to find the real slide
    if (targetIndex < 0 && slickInstance.options.infinite) {
      const slideCount = slickInstance.slideCount;
      // Convert negative index to positive by adding slide count
      targetIndex = targetIndex + slideCount;
      // console.log('Converted negative index to:', targetIndex);
    }
    
    // console.log('Final index to navigate to:', targetIndex);
    $carousel.slick('slickGoTo', targetIndex);
  });

  // Handle image changes on carousel change
  $('.case-carousel').on('beforeChange', function(event, slick, currentSlide, nextSlide) {
    const nextSlideElement = slick.$slides[nextSlide];
    const image = $(nextSlideElement).data('image');
    if (image) {
      changeConfigImage(image);
    }
  });

  // Also handle image changes on afterChange for redundancy
  $('.case-carousel').on('afterChange', function(event, slick, currentSlide) {
    const currentSlideElement = slick.$slides[currentSlide];
    const image = $(currentSlideElement).find('.item').data('image');
    if (image) {
      changeConfigImage(image);
    }
  });

  // Recalculate price when carousel changes
  $('.case-carousel').on('afterChange init', function () {
    updateTotalPrice();
  
    // Wait a tiny bit to let .slick-center update
    setTimeout(() => {
      checkForIncompatibilities();
    }, 10);
  });

  $('.case-carousel').on('click', '.item', function () {
    const image = $(this).data('image');
    if (image) {
      changeConfigImage(image);
    }
  });

  let $lastItem = null;
  let $lastP = null;

  // $('.case-carousel').on('mouseenter', '.item', function(e) {
  //   if (!isDesktop()) return;
  //   const $item = $(this);
  //   const $p = $item.find('p');
  //   $lastItem = $item;
  //   $lastP = $p;
  //   $('.case-carousel-title').empty().append($p.show());
  // });

  // $('.case-carousel').on('mousemove', '.item', function(e) {
  //   if (!isDesktop()) return;
  //   $('.case-carousel-title').css({
  //     left: e.clientX + 15 + 'px',
  //     top: e.clientY + 15 + 'px',
  //     position: 'fixed',
  //     display: 'block',
  //     pointerEvents: 'none',
  //     zIndex: 9999
  //   });
  // });

  // $('.case-carousel').on('mouseleave', '.item', function(e) {
  //   if (!isDesktop()) return;
  //   if ($lastItem && $lastP) {
  //     $lastItem.append($lastP.hide());
  //     $lastItem = null;
  //     $lastP = null;
  //   }
  //   $('.case-carousel-title').hide();
  // });

  proceedBtn.addEventListener('click', function (e) {
    clickProceedBtn(e);
  });

  function toggleCustomSelect(selectEl) {
    const customSelect = selectEl.closest('.section-configurator__custom-select');
    const options = customSelect.querySelector('.section-configurator__custom-select__options');
    if (options.classList.contains('section-configurator__custom-select__options--open')) {
      options.classList.remove('section-configurator__custom-select__options--open');
    } else {
      options.classList.add('section-configurator__custom-select__options--open');
    }
  }  

  function closeAllCustomSelects() {
    document.querySelectorAll('.section-configurator__custom-select__options--open').forEach(options => {
      options.classList.remove('section-configurator__custom-select__options--open');
    });
  }

  // Close dropdown when clicking outside
  document.addEventListener('click', function(event) {
    const isClickInside = event.target.closest('.section-configurator__custom-select');
    if (!isClickInside) {
      closeAllCustomSelects();
    }
  });

  // Close dropdowns when pressing escape
  document.addEventListener('keydown', function(event) {
    if (event.key === 'Escape') {
      closeAllCustomSelects();
    }
  });

  var customSelects = document.querySelectorAll('.section-configurator__custom-select');
  customSelects.forEach(function (customSelect) {
    customSelect.querySelector('.section-configurator__custom-select__trigger').addEventListener('click', function () {
      // Close all other custom selects first
      console.log('closeAllCustomSelects');
      closeAllCustomSelects();
      toggleCustomSelect(customSelect);
    });
  });

  var customOptions = document.querySelectorAll('.section-configurator__custom-select__option');

  function selectCustomOption(option) {
    const customSelect = option.closest('.section-configurator__custom-select');
    const selectWrapper = customSelect.closest('.section-configurator__select');
    const nativeSelect = selectWrapper.querySelector('select');

    // Find matching native option index
    const selectedText = option.innerText.trim();
    let matchedIndex = -1;
    for (let i = 0; i < nativeSelect.options.length; i++) {
      if (nativeSelect.options[i].textContent.trim() === selectedText) {
        matchedIndex = i;
        break;
      }
    }

    // Set native select value and trigger change
    if (matchedIndex > -1) {
      nativeSelect.selectedIndex = matchedIndex;
      nativeSelect.dispatchEvent(new Event('change'));
    }

    // Update the custom select trigger
    customSelect.querySelector('.section-configurator__custom-select__trigger div').innerText = selectedText;

    // Close options dropdown
    toggleCustomSelect(customSelect);
  }

  customOptions.forEach(function (option) {
	  option.addEventListener('click', function () {
	    // Remove 'active' from all siblings
	    option.parentNode.querySelectorAll('.active').forEach(el => {
	      el.classList.remove('active');
	    });

	    // Add 'active' to the clicked one
	    option.classList.add('active');

	    // Your existing function, if needed
	    selectCustomOption(option);
	  });
	});

  function sortDropdowns() {
    var dropdowns = Array.from(document.querySelectorAll('.section-configurator__custom-select__options'));

    console.log('dropdowns', dropdowns);
    
    dropdowns.forEach(dropdown => {
      var options = Array.from(dropdown.querySelectorAll('.section-configurator__custom-select__option'));
      
      // Sort options by data-price attribute (ascending - lowest to highest)
      options.sort((a, b) => {
        var priceA = parseFloat(a.getAttribute('data-price').replace(/,/g, '')) || 0;
        var priceB = parseFloat(b.getAttribute('data-price').replace(/,/g, '')) || 0;
        return priceA - priceB;
      });
      
      // Re-append sorted options to maintain order
      options.forEach(option => {
        dropdown.appendChild(option);
      });
      
      // Click the first (cheapest) option if it exists
      if (options.length > 0) {
        options[0].click();
        document.querySelector('body').click();
      }
    });
  }

  document.querySelectorAll('select').forEach(attachSelectListeners);
  autoSelectCheapestOptions();
  updateTotalPrice();
  checkForIncompatibilities();
  sortDropdowns();
});

    console.log('sortedDropdowns', sortedDropdowns);
