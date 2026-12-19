mergeInto(LibraryManager.library, {
  JingshiFieldMenu: function(kind, general, ads, muted, time, value, hp, items) {
    Module.canvas.fieldMenu.present(kind, general, ads, muted, time, value, hp, items);
  },
  JingshiFieldEvent: function() {
    return Module.canvas.fieldMenu.read();
  }
});
