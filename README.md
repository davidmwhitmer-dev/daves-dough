# Dave’s Dough

A static pizza dough calculator. [Open Dave’s Dough](https://davidmwhitmer-dev.github.io/daves-dough/).

Choose New York, Neapolitan or round pan pizza, then adjust the quantity and diameter. The recipe switches between grams and ounces. Check off ingredients as you weigh them. Save favorite combinations with the bookmark, or plan backward from pizza night. The planner saves one active schedule on this device. Sharing a link sends the settings only. Copying or printing the full recipe includes the schedule.

## Recipe notes

The New York preset follows [Dough Guy’s interactive calculator](https://doughguy.co/pages/dough) and [published recipe](https://www.youtube.com/watch?v=D40OMdLDCtU), checked December 19, 2026. Use bread flour, 62% water, 0.4% active dry yeast, 2.5% salt, 2% sugar and 3.3% olive oil. Ferment cold for 48–96 hours. The default is 72 hours.

Dough ball targets and flour scaling were calibrated from rendered outputs for the standard wheat recipe. The mix contains about 0.77% more than the target portions. Small discrepancies can also come from rounding each ingredient for display. The app supports the reference’s 10–20 inch range and extends quantity to 40 pizzas. The original pan and Neapolitan weights and instant yeast formulas are unchanged.

## Development

Serve this folder with `python3 -m http.server 8000`, then open http://localhost:8000/. Run `node --test` with Node 20 or later. No build step is required.

- `dough.js` owns the formulas, units, input validation and elapsed-time schedule.
- `app.js` handles the calculator, saved settings, checklist, planning and sharing.
- `preview.js` uses the existing Three.js r128 bundle (MIT) with a Canvas fallback.
- `dough-sw.js` caches only the calculator files for offline use after an initial online load. On release, increment the cache version and update matching asset query versions in both index.html and dough-sw.js. External fonts are optional.
- `tape-cam/` is an independent project.

## Sauce and freezer nights

The [Dough Guy sauce recipe](https://www.youtube.com/watch?v=RqhzJWs7HsU) uses one can of crushed tomatoes. The [brand’s can](https://www.biancodinapoli.com/our-products) is 28 oz. “My pizzas” estimates a quarter can per 16-inch pizza and scales with pizza area. That serving size is our estimate.

The NY freezer guide adapts [America’s Test Kitchen’s method](https://www.americastestkitchen.com/how-tos/9829-freezing-thin-crust-pizza-dough). Portion before the first 24 hours in the fridge to match the NY workflow. Freeze those balls before the longer fresh ferment. The “From freezer” plan allows a full day to thaw in the refrigerator and up to two hours to relax. Adjust if the center is still frozen. The two-week target is for quality.

Download the .ics file from the planner to import step reminders into a calendar. Saving a plan in the app alone does not set any system alerts. Changing a plan does not update previously imported calendar events.
