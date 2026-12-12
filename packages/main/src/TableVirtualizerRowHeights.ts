/* eslint-disable no-bitwise */

// Heights are rounded to 1/64 px. Such values are exact in floating-point arithmetic,
// so repeatedly adding and removing heights in the trees never accumulates rounding errors.
const HEIGHT_PRECISION = 64;

// Every estimate change moves all unmeasured rows, so changes below 1% are ignored.
const ESTIMATE_TOLERANCE = 0.01;

/**
 * Row heights of the `ui5-table-virtualizer`.
 *
 * A row either has a measured height, or it uses the shared estimate (the average measured height).
 * Two Fenwick trees (binary indexed trees) over the measured rows answer the layout questions in O(log n):
 * - `_measuredHeightTree` sums the measured heights,
 * - `_measuredCountTree` counts the measured rows.
 *
 * The top offset of a row is the measured height before it plus the unmeasured rows before it times the estimate.
 * Changing the estimate is therefore O(1) and never touches the trees.
 *
 * Memory per row: 4 bytes (height) + 8 bytes (height tree) + 4 bytes (count tree).
 *
 * @class
 * @private
 */
class TableVirtualizerRowHeights {
	_count = 0;
	_measuredHeights = new Float32Array(0); // 0 means "not measured"
	_measuredHeightTree = new Float64Array(1);
	_measuredCountTree = new Uint32Array(1);
	_highestTreeStep = 0;
	_initialEstimate: number;
	_estimate: number;
	_estimateSampleSize = 0;

	constructor(estimate: number) {
		this._initialEstimate = estimate;
		this._estimate = estimate;
	}

	get count() {
		return this._count;
	}

	/**
	 * The height of every unmeasured row, in whole pixels, so that loading rows can be rendered with exactly this height.
	 */
	get estimate() {
		return this._estimate;
	}

	/**
	 * Sets the estimate that is used until the first rows are measured.
	 * Afterwards, the estimate is the average measured height, see `updateEstimate`.
	 */
	setInitialEstimate(estimate: number) {
		this._initialEstimate = estimate;
		if (!this._estimateSampleSize) {
			this._estimate = estimate;
		}
	}

	/**
	 * Updates the estimate to the average measured height.
	 * The estimate is only updated once the measured sample has doubled, so that unmeasured rows rarely move.
	 * @returns whether the estimate changed
	 */
	updateEstimate() {
		let measuredHeight = 0;
		let measuredCount = 0;
		for (let i = this._count; i > 0; i -= i & -i) {
			measuredHeight += this._measuredHeightTree[i];
			measuredCount += this._measuredCountTree[i];
		}

		let estimate = this._initialEstimate;
		if (measuredCount) {
			if (this._estimateSampleSize && measuredCount < 2 * this._estimateSampleSize) {
				return false;
			}
			this._estimateSampleSize = measuredCount;
			estimate = Math.round(measuredHeight / measuredCount);
			if (Math.abs(estimate - this._estimate) < this._estimate * ESTIMATE_TOLERANCE) {
				return false;
			}
		} else {
			this._estimateSampleSize = 0;
		}

		const changed = estimate !== this._estimate;
		this._estimate = estimate;
		return changed;
	}

	/**
	 * Changes the row count and keeps the measured heights of the remaining rows.
	 */
	setCount(count: number) {
		count = Math.max(0, Math.floor(count)) || 0;
		if (count !== this._count) {
			const heights = new Float32Array(count);
			heights.set(this._measuredHeights.subarray(0, Math.min(count, this._count)));
			this._measuredHeights = heights;
			this._count = count;
			this._rebuildTrees();
		}
	}

	clear() {
		this._measuredHeights.fill(0);
		this._estimateSampleSize = 0;
		this._estimate = this._initialEstimate;
		this._rebuildTrees();
	}

	isMeasured(index: number) {
		return this._measuredHeights[index] > 0;
	}

	height(index: number) {
		return this._measuredHeights[index] || this._estimate;
	}

	/**
	 * Stores the measured height of a row.
	 * @returns whether the height changed
	 */
	setHeight(index: number, height: number) {
		height = Math.round(height * HEIGHT_PRECISION) / HEIGHT_PRECISION;
		const previous = this._measuredHeights[index];
		if (index < 0 || index >= this._count || height <= 0 || height === previous) {
			return false;
		}

		this._measuredHeights[index] = height;
		this._addToTrees(index, height - previous, previous ? 0 : 1);
		return true;
	}

	/**
	 * Drops the measured height of a row, so that it uses the estimate again.
	 * @returns whether the height changed
	 */
	clearHeight(index: number) {
		const previous = this._measuredHeights[index];
		if (!previous) {
			return false;
		}

		this._measuredHeights[index] = 0;
		this._addToTrees(index, -previous, -1);
		return previous !== this._estimate;
	}

	/**
	 * Returns the top offset of a row, which is the total height of all rows before it.
	 */
	offsetOf(index: number) {
		index = Math.max(0, Math.min(index, this._count));
		let measuredHeight = 0;
		let measuredCount = 0;
		for (let i = index; i > 0; i -= i & -i) {
			measuredHeight += this._measuredHeightTree[i];
			measuredCount += this._measuredCountTree[i];
		}
		return measuredHeight + (index - measuredCount) * this._estimate;
	}

	totalHeight() {
		return this.offsetOf(this._count);
	}

	/**
	 * Returns the index of the row at the given offset, by descending the trees from the highest power of two.
	 */
	indexAt(offset: number) {
		if (this._count === 0 || offset <= 0) {
			return 0;
		}

		let index = 0;
		let measuredHeight = 0;
		let measuredCount = 0;
		for (let step = this._highestTreeStep; step > 0; step >>= 1) {
			const next = index + step;
			if (next <= this._count) {
				const nextHeight = measuredHeight + this._measuredHeightTree[next];
				const nextCount = measuredCount + this._measuredCountTree[next];
				if (nextHeight + (next - nextCount) * this._estimate <= offset) {
					index = next;
					measuredHeight = nextHeight;
					measuredCount = nextCount;
				}
			}
		}

		return Math.min(index, this._count - 1);
	}

	_addToTrees(index: number, heightDelta: number, countDelta: number) {
		for (let i = index + 1; i <= this._count; i += i & -i) {
			this._measuredHeightTree[i] += heightDelta;
			this._measuredCountTree[i] += countDelta;
		}
	}

	_rebuildTrees() {
		const count = this._count;
		const heightTree = new Float64Array(count + 1);
		const countTree = new Uint32Array(count + 1);
		for (let i = 1; i <= count; i++) {
			const height = this._measuredHeights[i - 1];
			heightTree[i] += height;
			countTree[i] += height ? 1 : 0;
			const parent = i + (i & -i);
			if (parent <= count) {
				heightTree[parent] += heightTree[i];
				countTree[parent] += countTree[i];
			}
		}
		this._measuredHeightTree = heightTree;
		this._measuredCountTree = countTree;
		this._highestTreeStep = count ? 2 ** Math.floor(Math.log2(count)) : 0;
	}
}

export default TableVirtualizerRowHeights;
