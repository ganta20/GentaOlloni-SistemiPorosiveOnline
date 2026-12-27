<?php

/** Apply the database-configured product discount and expose consistent price fields. */
function apply_product_discount(array $product): array
{
    $basePrice = (float) ($product['price'] ?? 0);
    $discount = max(0, min(100, (float) ($product['discount_percent'] ?? 0)));
    $product['original_price'] = number_format($basePrice, 2, '.', '');
    $product['discount_percent'] = number_format($discount, 2, '.', '');
    $product['price'] = number_format(round($basePrice * (1 - $discount / 100), 2), 2, '.', '');
    return $product;
}
