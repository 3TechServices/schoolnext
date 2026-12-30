<?php

declare(strict_types=1);

namespace Drupal\schoolnext_admin\Controller;

use Drupal\Core\Cache\CacheableJsonResponse;
use Drupal\Core\Cache\CacheableMetadata;
use Drupal\Core\Controller\ControllerBase;

/**
 * Exposes bie_uswds Identifier settings as JSON for the Next.js frontend.
 */
final class IdentifierSettingsController extends ControllerBase {

  /**
   * Returns the BIE USWDS identifier configuration.
   */
  public function get(): CacheableJsonResponse {
    $config = $this->config('bie_uswds.settings');

    $enabled = $config->get('uswds_identifier_enabled');
    $usagov = $config->get('uswds_identifier_usagov_enabled');

    $parents = [];
    foreach ([1, 2] as $idx) {
      $name = trim((string) ($config->get("uswds_identifier_parent{$idx}_name") ?? ''));
      $url = trim((string) ($config->get("uswds_identifier_parent{$idx}_url") ?? ''));
      $logo = trim((string) ($config->get("uswds_identifier_parent{$idx}_logo") ?? ''));
      $alt = trim((string) ($config->get("uswds_identifier_parent{$idx}_logo_alt") ?? ''));
      if ($name !== '' || $logo !== '') {
        $parents[] = [
          'name' => $name,
          'url' => $url ?: '#',
          'logo' => $logo,
          'alt' => $alt ?: ($name . ' logo'),
        ];
      }
    }

    $raw_links = (string) ($config->get('uswds_identifier_required_links') ?? '');
    $links = [];
    foreach (preg_split('/\r\n|\r|\n/', $raw_links) as $line) {
      $line = trim($line);
      if ($line === '' || !str_contains($line, '|')) {
        continue;
      }
      [$label, $href] = array_map('trim', explode('|', $line, 2));
      if ($label !== '' && $href !== '') {
        $links[] = ['label' => $label, 'href' => $href];
      }
    }

    $response = new CacheableJsonResponse([
      'enabled' => $enabled === NULL ? TRUE : (bool) $enabled,
      'domain' => (string) ($config->get('uswds_identifier_domain') ?: 'bie.edu'),
      'parents' => $parents,
      'links' => $links,
      'usagovEnabled' => $usagov === NULL ? TRUE : (bool) $usagov,
    ]);

    $cache = new CacheableMetadata();
    $cache->addCacheableDependency($config);
    $response->addCacheableDependency($cache);

    return $response;
  }

}
