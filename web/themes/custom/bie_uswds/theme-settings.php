<?php

/**
 * @file
 * Theme settings for BIE USWDS Subtheme.
 */

use Drupal\Core\Form\FormStateInterface;

/**
 * Implements hook_form_system_theme_settings_alter().
 */
function bie_uswds_form_system_theme_settings_alter(array &$form, FormStateInterface $form_state): void {
  $form['uswds_identifier_fieldset'] = [
    '#type' => 'details',
    '#title' => t('USWDS Identifier (Multiple parents and logos)'),
    '#open' => TRUE,
  ];

  $form['uswds_identifier_fieldset']['uswds_identifier_enabled'] = [
    '#type' => 'checkbox',
    '#title' => t('Display USWDS Identifier'),
    '#default_value' => theme_get_setting('uswds_identifier_enabled') ?? TRUE,
  ];

  $form['uswds_identifier_fieldset']['uswds_identifier_domain'] = [
    '#type' => 'textfield',
    '#title' => t('Domain'),
    '#description' => t('Example: bie.edu or bieschool.website'),
    '#default_value' => theme_get_setting('uswds_identifier_domain') ?? 'bie.edu',
    '#states' => [
      'visible' => [':input[name="uswds_identifier_enabled"]' => ['checked' => TRUE]],
    ],
  ];

  // Parent 1.
  $form['uswds_identifier_fieldset']['parent1'] = [
    '#type' => 'details',
    '#title' => t('Parent Agency 1'),
    '#open' => TRUE,
    '#states' => [
      'visible' => [':input[name="uswds_identifier_enabled"]' => ['checked' => TRUE]],
    ],
  ];
  $form['uswds_identifier_fieldset']['parent1']['uswds_identifier_parent1_name'] = [
    '#type' => 'textfield',
    '#title' => t('Parent 1 Name'),
    '#default_value' => theme_get_setting('uswds_identifier_parent1_name') ?? 'Bureau of Indian Education',
  ];
  $form['uswds_identifier_fieldset']['parent1']['uswds_identifier_parent1_url'] = [
    '#type' => 'textfield',
    '#title' => t('Parent 1 URL'),
    '#default_value' => theme_get_setting('uswds_identifier_parent1_url') ?? 'https://www.bie.edu',
  ];
  $form['uswds_identifier_fieldset']['parent1']['uswds_identifier_parent1_logo'] = [
    '#type' => 'textfield',
    '#title' => t('Parent 1 Logo Path or URL'),
    '#description' => t('Path relative to site root (e.g. /themes/custom/bie_uswds/logo.png) or full URL.'),
    '#default_value' => theme_get_setting('uswds_identifier_parent1_logo') ?? '/themes/custom/bie_uswds/logo.png',
  ];
  $form['uswds_identifier_fieldset']['parent1']['uswds_identifier_parent1_logo_alt'] = [
    '#type' => 'textfield',
    '#title' => t('Parent 1 Logo Alt Text'),
    '#default_value' => theme_get_setting('uswds_identifier_parent1_logo_alt') ?? 'Bureau of Indian Education logo',
  ];

  // Parent 2.
  $form['uswds_identifier_fieldset']['parent2'] = [
    '#type' => 'details',
    '#title' => t('Parent Agency 2'),
    '#open' => TRUE,
    '#states' => [
      'visible' => [':input[name="uswds_identifier_enabled"]' => ['checked' => TRUE]],
    ],
  ];
  $form['uswds_identifier_fieldset']['parent2']['uswds_identifier_parent2_name'] = [
    '#type' => 'textfield',
    '#title' => t('Parent 2 Name'),
    '#default_value' => theme_get_setting('uswds_identifier_parent2_name') ?? 'U.S. Department of the Interior',
  ];
  $form['uswds_identifier_fieldset']['parent2']['uswds_identifier_parent2_url'] = [
    '#type' => 'textfield',
    '#title' => t('Parent 2 URL'),
    '#default_value' => theme_get_setting('uswds_identifier_parent2_url') ?? 'https://www.doi.gov',
  ];
  $form['uswds_identifier_fieldset']['parent2']['uswds_identifier_parent2_logo'] = [
    '#type' => 'textfield',
    '#title' => t('Parent 2 Logo Path or URL'),
    '#description' => t('Path relative to site root or full URL.'),
    '#default_value' => theme_get_setting('uswds_identifier_parent2_logo') ?? '/themes/custom/bie_uswds/logo.png',
  ];
  $form['uswds_identifier_fieldset']['parent2']['uswds_identifier_parent2_logo_alt'] = [
    '#type' => 'textfield',
    '#title' => t('Parent 2 Logo Alt Text'),
    '#default_value' => theme_get_setting('uswds_identifier_parent2_logo_alt') ?? 'U.S. Department of the Interior logo',
  ];

  $default_links = implode("\n", [
    'About BIE|https://www.bie.edu/landing-page/about-us',
    'Accessibility support|https://www.doi.gov/accessibility',
    'FOIA requests|https://www.doi.gov/foia',
    'No FEAR Act data|https://www.doi.gov/pmb/eeo/no-fear-act',
    'Office of the Inspector General|https://www.doioig.gov',
    'Performance reports|https://www.doi.gov/performance',
    'Privacy policy|https://www.doi.gov/privacy',
  ]);

  $form['uswds_identifier_fieldset']['uswds_identifier_required_links'] = [
    '#type' => 'textarea',
    '#title' => t('Required Links'),
    '#description' => t('One link per line in the format: <code>Label|URL</code>'),
    '#rows' => 7,
    '#default_value' => theme_get_setting('uswds_identifier_required_links') ?? $default_links,
    '#states' => [
      'visible' => [':input[name="uswds_identifier_enabled"]' => ['checked' => TRUE]],
    ],
  ];

  $form['uswds_identifier_fieldset']['uswds_identifier_usagov_enabled'] = [
    '#type' => 'checkbox',
    '#title' => t('Show USA.gov link section'),
    '#default_value' => theme_get_setting('uswds_identifier_usagov_enabled') ?? TRUE,
    '#states' => [
      'visible' => [':input[name="uswds_identifier_enabled"]' => ['checked' => TRUE]],
    ],
  ];
}
