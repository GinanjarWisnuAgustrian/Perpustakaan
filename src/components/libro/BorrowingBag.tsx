import { useApp } from "@/context/AppContext";
import { Trash, ShoppingCart } from "@phosphor-icons/react";
import GlassPanel from "@/components/libro/GlassPanel";

const BorrowingBag = () => {
  const { borrowingBag, removeFromBag, updateBookDuration } = useApp();

  if (borrowingBag.length === 0) {
    return null;
  }

  return (
    <GlassPanel className="p-6">
      <div className="flex items-center gap-2 mb-4">
        <ShoppingCart weight="bold" size={20} />
        <h3 className="text-lg font-bold">Borrowing Bag</h3>
        <span className="ml-auto bg-primary text-primary-foreground px-2 py-0.5 rounded-full text-xs font-bold">
          {borrowingBag.length}
        </span>
      </div>

      <div className="space-y-3 max-h-96 overflow-y-auto">
        {borrowingBag.map((book) => (
          <div
            key={book.id}
            className="flex gap-3 p-3 rounded-xl bg-foreground/5 hover:bg-foreground/10 transition-colors"
          >
            <img
              src={book.coverImage}
              alt={book.title}
              className="w-12 h-16 object-cover rounded-lg flex-shrink-0"
            />
            <div className="flex-1 min-w-0">
              <h4 className="font-bold text-sm truncate">{book.title}</h4>
              <p className="text-xs text-muted-foreground truncate">{book.author}</p>
              <div className="mt-2">
                <select
                  value={book.duration}
                  onChange={(e) => updateBookDuration(book.id, Number(e.target.value))}
                  className="text-xs px-2 py-1 rounded-lg bg-background/50 border border-border focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value={7}>7 Days</option>
                  <option value={14}>14 Days</option>
                  <option value={30}>30 Days</option>
                </select>
              </div>
            </div>
            <button
              onClick={() => removeFromBag(book.id)}
              className="text-failed-foreground hover:text-failed transition-colors flex-shrink-0"
            >
              <Trash weight="bold" size={18} />
            </button>
          </div>
        ))}
      </div>
    </GlassPanel>
  );
};

export default BorrowingBag;
