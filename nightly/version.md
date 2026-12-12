commit 1d0fbd383537c3dc2407209f85610d61ade32364
Author: stoyanovski <45463432+stoyanovski@users.noreply.github.com>
Date:   Fri Dec 11 18:02:38 2026 +0100

    test(ui5-table): add row header column with sticky behavior (#14339)
    
    * test(ui5-table): add row header column with sticky behavior
    
    * fix(ui5-table): simplify row header state and sticky positioning
    
    Require consumers to mark first-column row headers explicitly and derive sticky positioning through CSS. Update tests and accessibility samples.
    
    * fix(ui5-table): preserve row header focus and disable stickiness on small screens
    
    Preserve the sticky divider while exposing row focus outlines, disable row-header stickiness below 600px with CSS, and add responsive regression coverage and sample highlights.
    
    * test(ui5-table): assert the available horizontal scroll
    
    * fix(ui5-table): keep group headers sticky with row headers
    
    Add country group rows to the row-header test page and cover horizontal scrolling in LTR and RTL.
    
    * fix(ui5-table): show row header divider only when scrolled
    
    Use a container scroll-state query and cover divider visibility in LTR and RTL.
    
    * fix(ui5-table): show row selection border on row header
    
    * fix(ui5-table): improve row header role and divider behavior
    
    Move row-header role selection into the cell, simplify group-row content markup, and keep the divider visible when scroll-state queries are not supported.
